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
  lien: "flduhmNsdt0zjwUJC",
  integral: "fld7STDzQwHW8N4Ez",
  pourquoi: "fldhs643g4t5krvRN",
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
  /** Où lire le texte de l'autrice en entier (site officiel gratuit, ou librairie), s'il y en a un. */
  lien: string | null;
  /** Le texte entier, seulement s'il est libre de droits (dans notre traduction). */
  integral: string;
  /** Pourquoi ce détour compte, et ce qu'on trouvera dans le texte (affiché en premier). */
  pourquoi: string;
};

const texte = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const choix = (v: unknown) => (v && typeof v === "object" && "name" in v ? String((v as { name: unknown }).name) : texte(v));

/**
 * Le détour de la quête du mois ; à défaut un détour « Fil rouge » ; à défaut rien, sans rien dire.
 * Les détours « Fil rouge » tournent d'un mois à l'autre, dans l'ordre où ils ont été créés : avec trois détours
 * en fil rouge, un chemin de trois mois les rencontre tous les trois (c'est le réglage du test).
 */
export async function detourDeLaQuete(quete: QueteId, mois: number): Promise<Detour | null> {
  try {
    const { table, ...champs } = DETOURS;
    const lignes = (await lireTable(table, Object.values(champs))).filter((l) => choix(l.fields[DETOURS.statut]) === "Validé" && texte(l.fields[DETOURS.titre]));
    const de = (nom: string) => lignes.filter((l) => choix(l.fields[DETOURS.quete]) === nom);
    const cree = (l: object) => String((l as { createdTime?: string }).createdTime ?? "");
    const filRouge = de("Fil rouge").sort((a, b) => cree(a).localeCompare(cree(b)));
    const l = de(QUETE[quete].nom)[0] ?? (filRouge.length ? filRouge[((mois % filRouge.length) + filRouge.length) % filRouge.length] : undefined);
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
      lien: /^https:\/\//.test(texte(f[DETOURS.lien])) ? texte(f[DETOURS.lien]) : null,
      integral: texte(f[DETOURS.integral]),
      pourquoi: texte(f[DETOURS.pourquoi]),
    };
  } catch {
    // Le détour est un plus : s'il ne se charge pas, la semaine s'affiche sans lui.
    return null;
  }
}
