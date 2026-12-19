import "server-only";

import { Prisma } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

const AGENT_CACHE_TAG = "agents";
const CACHE_SECONDS = 300;

export const getCachedAgentPage = unstable_cache(
  async (where: Prisma.AgentWhereInput, skip: number, take: number) => {
    const [agents, total] = await Promise.all([
      prisma.agent.findMany({
        where,
        orderBy: [{ nom: "asc" }, { prenom: "asc" }],
        skip,
        take,
      }),
      prisma.agent.count({ where }),
    ]);

    return { agents, total };
  },
  ["agent-page"],
  { revalidate: CACHE_SECONDS, tags: [AGENT_CACHE_TAG] }
);

export const getCachedAgents = unstable_cache(
  async (where: Prisma.AgentWhereInput) =>
    prisma.agent.findMany({
      where,
      orderBy: [{ nom: "asc" }, { prenom: "asc" }],
    }),
  ["agent-list"],
  { revalidate: CACHE_SECONDS, tags: [AGENT_CACHE_TAG] }
);

export const getCachedExportAgents = unstable_cache(
  async () =>
    prisma.agent.findMany({
      orderBy: [{ nom: "asc" }, { prenom: "asc" }],
    }),
  ["agent-export-list"],
  { revalidate: CACHE_SECONDS, tags: [AGENT_CACHE_TAG] }
);

export const getCachedAgent = unstable_cache(
  async (id: string) => prisma.agent.findUnique({ where: { id } }),
  ["agent-by-id"],
  { revalidate: CACHE_SECONDS, tags: [AGENT_CACHE_TAG] }
);

export const getCachedPublicAgent = unstable_cache(
  async (id: string) =>
    prisma.agent.findUnique({
      where: { id },
      select: {
        nom: true,
        prenom: true,
        matricule: true,
        fonction: true,
        departement: true,
        photoUrl: true,
        statut: true,
        dateEntree: true,
        telephone: true,
        email: true,
      },
    }),
  ["public-agent-by-id"],
  { revalidate: CACHE_SECONDS, tags: [AGENT_CACHE_TAG] }
);

export const getCachedDashboardData = unstable_cache(
  async () =>
    Promise.all([
      prisma.agent.count(),
      prisma.agent.count({ where: { statut: "actif" } }),
      prisma.agent.groupBy({
        by: ["departement"],
        _count: { _all: true },
        orderBy: { _count: { departement: "desc" } },
      }),
      prisma.agent.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    ]),
  ["agent-dashboard"],
  { revalidate: CACHE_SECONDS, tags: [AGENT_CACHE_TAG] }
);
