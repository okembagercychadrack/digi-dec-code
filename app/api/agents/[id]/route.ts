import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { getCachedAgent } from "@/lib/agent-cache";
import { prisma } from "@/lib/db";
import { verifyUrl } from "@/lib/brand";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const agent = await getCachedAgent(id);
  if (!agent) return Response.json({ error: "Agent introuvable." }, { status: 404 });
  return Response.json({ agent: { ...agent, verifyUrl: verifyUrl(agent.id) } });
}

const photoUrlSchema = z
  .string()
  .trim()
  .nullish()
  .refine((value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return ["http:", "https:", "data:", "blob:"].includes(url.protocol);
    } catch {
      return false;
    }
  }, "URL ou image invalide.");

const PatchSchema = z.object({
  nom: z.string().trim().min(2).optional(),
  prenom: z.string().trim().min(2).optional(),
  fonction: z.string().trim().nullish(),
  departement: z.string().trim().nullish(),
  sexe: z.enum(["M", "F"]).nullish(),
  telephone: z.string().trim().nullish(),
  email: z.email().nullish(),
  dateNaissance: z.coerce.date().nullish(),
  dateEntree: z.coerce.date().nullish(),
  photoUrl: photoUrlSchema,
  statut: z.enum(["actif", "inactif"]).optional(),
  cardModel: z.enum(["duo", "portrait"]).optional(),
  cardColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Corps JSON invalide." }, { status: 400 });
  }

  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Validation echouee.", issues: parsed.error.issues }, { status: 422 });
  }

  try {
    const agent = await prisma.agent.update({ where: { id }, data: parsed.data });
    revalidateTag("agents", { expire: 0 });
    revalidatePath("/export");
    return Response.json({ agent: { ...agent, verifyUrl: verifyUrl(agent.id) } });
  } catch (e) {
    console.error("[PATCH /api/agents/:id]", e);
    return Response.json({ error: "Agent introuvable ou mise a jour impossible." }, { status: 404 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await prisma.agent.delete({ where: { id } });
    revalidateTag("agents", { expire: 0 });
    revalidatePath("/export");
    return Response.json({ success: true });
  } catch (e) {
    console.error("[DELETE /api/agents/:id]", e);
    return Response.json({ error: "Agent introuvable." }, { status: 404 });
  }
}
