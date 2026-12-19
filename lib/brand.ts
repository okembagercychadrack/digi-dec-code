// Charte graphique DIGIGED, extraite du flyer officiel (logo mosaïque verte sur
// fond bleu marine). Source unique de vérité : les cartes, le shell de l'app et
// la page publique de vérification lisent toutes ces valeurs.

export const BRAND = {
  name: "DIGIGED",
  tagline: "Digitalisation & numérisation des archives",
  slogan: "Préservez. Valorisez. Accédez.",
  navy: "#0A2472",
  navyDeep: "#071A52",
  green: "#3DAE2B",
  greenSoft: "#4CAF50",
  phone: "+242 061138243",
  email: "okembasmileychado@gmail.com",
} as const;

export const DEPARTEMENTS = [
  "Collecte",
  "Numérisation",
  "Traitement & OCR",
  "Mise à disposition",
  "Administration",
  "Informatique",
  "Commercial",
] as const;

export const STATUTS = ["actif", "inactif"] as const;
export const SEXES = ["M", "F"] as const;

const PRODUCTION_APP_URL = "https://digi-code2.netlify.app";
const LOCAL_APP_URL = "http://localhost:3000";

// URL encodée dans le QR code du badge : elle ouvre la page publique de
// vérification. On lit NEXT_PUBLIC_APP_URL pour que les badges imprimés depuis
// un déploiement pointent vers ce déploiement et non vers localhost.
export function verifyUrl(agentId: string): string {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const configured = configuredUrl ? new URL(configuredUrl) : null;
  const isLoopback =
    configured?.hostname === "localhost" ||
    configured?.hostname === "127.0.0.1" ||
    configured?.hostname === "[::1]";
  const base =
    process.env.NODE_ENV === "production"
      ? configured && !isLoopback
        ? configured.origin
        : PRODUCTION_APP_URL
      : configured?.origin ?? LOCAL_APP_URL;

  return `${base}/verify/${encodeURIComponent(agentId)}`;
}
