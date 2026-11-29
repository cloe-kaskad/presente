import "server-only";
import { QUETE, type QueteId } from "@/lib/questionnaire/contenu";
import { lireTable } from "./airtable";

/**
 * Les détours (brief V0.15, partie 2) : un contenu en plus dans la halte de la semaine 2. Un épisode qui explique
 * le fond d'une idée, et un court texte à lire ou pas. Il ne compte pas dans les étapes.
 * Table Airtable « P! Détours », en lecture seule. Seuls les détours « Validé » sont montrés.
 * L'audio : le nom du fichier, rangé dans public/audio/detours/ (en attendant la page « Déposer un audio »).
 */
const DETOURS = {
  table: "tbl9aiAVLmk5qtPjZ",
  titre: "fldes0VuVp64jSd0H",
  quete: "fldZqlOpBn4hpm7sK",
  statut: "fld9PE80boSLicjgQ",
  phrase: "fldAsqdycl4JiypiY",
  texte: "fldt99WLSXg1fUYhx",
  autrice: "fldxaAMOmWM02yDnj",
  source: "flduW0PglIVPrAEpd",
  audio: "fld5s3AgGTl6sUkwA",
  duree: "fldrlBBQrYwuKxTt1",
  voix: "fld3E40kUH9A1GgZf",
} as const;

export type Detour = {
  id: string;
  titre: string;
  phrase: string;
  texte: string;
  autrice: string;
  source: string;
  audio: string | null;
  duree: number | null;
  synthese: boolean;
};

const texte = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const choix = (v: unknown) => (v && typeof v === "object" && "name" in v ? String((v as { name: unknown }).name) : texte(v));

/** Le détour de la quête du mois ; à défaut un détour « Fil rouge » ; à défaut rien, sans rien dire. */
export async function detourDeLaQuete(quete: QueteId): Promise<Detour | null> {
  try {
    const { table, ...champs } = DETOURS;
    const lignes = (await lireTable(table, Object.values(champs))).filter((l) => choix(l.fields[DETOURS.statut]) === "Validé" && texte(l.fields[DETOURS.titre]));
    const de = (nom: string) => lignes.find((l) => choix(l.fields[DETOURS.quete]) === nom);
    const l = de(QUETE[quete].nom) ?? de("Fil rouge");
    if (!l) return null;
    const f = l.fields;
    const fichier = texte(f[DETOURS.audio]);
    return {
      id: l.id,
      titre: texte(f[DETOURS.titre]),
      phrase: texte(f[DETOURS.phrase]),
      texte: texte(f[DETOURS.texte]),
      autrice: texte(f[DETOURS.autrice]),
      source: texte(f[DETOURS.source]),
      // Seulement un nom de fichier simple (pas de chemin).
      audio: /^[a-z0-9][a-z0-9._-]*\.(m4a|mp3|ogg|wav|aac)$/i.test(fichier) ? `/audio/detours/${fichier}` : null,
      duree: typeof f[DETOURS.duree] === "number" ? (f[DETOURS.duree] as number) : null,
      synthese: choix(f[DETOURS.voix]) !== "Cloé" && choix(f[DETOURS.voix]) !== "Autre voix humaine",
    };
  } catch {
    // Le détour est un plus : s'il ne se charge pas, la semaine s'affiche sans lui.
    return null;
  }
}
