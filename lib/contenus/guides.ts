/**
 * L'écoute des guides présélectionnés (table Airtable « P! Contenus Guide ») : les morceaux purs, testés.
 * Le programme qui les utilise est scripts/ecouter-guides.ts (lancé par GitHub, jamais par le site).
 * Pas d'import « @/… » ici : ce fichier est aussi lu directement par Node.
 */
import { mots, suiteRecopiee } from "./preparer.ts";

/** Le code de chaque quête, celui qui préfixe les capacités (VO1…) et les carcans, freins, questions (VO …). */
export const CODES: Record<string, string> = {
  "L'Argent": "AR",
  "La Voix": "VO",
  "Les Émotions": "EM",
  "Les Liens": "LI",
  "Le Travail": "TR",
  "Le Corps": "CO",
  "La Création": "CR",
};

export type Reperes = { capacites: string[]; carcans: string[]; freins: string[]; questions: string[] };

/** Dans les listes déroulantes d'Airtable, ce qui appartient à une quête (par son code). */
export function reperesDeLaQuete(code: string, options: Reperes): Reperes {
  const capacite = new RegExp(`^${code}\\d+ `);
  const autre = (l: string) => l.startsWith(`${code} `);
  return {
    capacites: options.capacites.filter((l) => capacite.test(l)),
    carcans: options.carcans.filter(autre),
    freins: options.freins.filter(autre),
    questions: options.questions.filter(autre),
  };
}

/** Un lien Apple Podcasts vers un épisode : le numéro de l'émission et celui de l'épisode. */
export function lienApple(lien: string): { emission: string; episode: string } | null {
  if (!/^https?:\/\/podcasts\.apple\.com\//.test(lien)) return null;
  const emission = lien.match(/\/id(\d+)/)?.[1];
  const episode = lien.match(/[?&]i=(\d+)/)?.[1];
  return emission && episode ? { emission, episode } : null;
}

export const estSpotify = (lien: string) => /^https?:\/\/open\.spotify\.com\//.test(lien);

/** Le nom d'une émission sans ce qui est entre parenthèses : « Question Genre (RTS Première) » devient « Question Genre ». */
export const sansParentheses = (t: string) => t.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();

/** La part des mots de `cherche` (plus de deux lettres) qu'on retrouve dans `texte`, entre 0 et 1. */
export function ressemblance(cherche: string, texte: string): number {
  const voulus = [...new Set(mots(cherche).filter((m) => m.length > 2))];
  if (!voulus.length) return 0;
  const presents = new Set(mots(texte));
  return voulus.filter((m) => presents.has(m)).length / voulus.length;
}

export type ResultatItunes = { trackId?: number; trackName?: string; collectionName?: string; episodeUrl?: string; feedUrl?: string; kind?: string };

/**
 * Parmi les épisodes rendus par l'annuaire d'Apple, celui qui porte ce titre dans cette émission.
 * Rend le lien du fichier audio, ou null si aucun ne ressemble assez (pour ne jamais transcrire le mauvais épisode).
 */
export function choisirEpisode(resultats: ResultatItunes[], titre: string, emission: string): string | null {
  let meilleur: { url: string; score: number } | null = null;
  const nom = sansParentheses(emission);
  for (const r of resultats) {
    if (!r.episodeUrl || !r.trackName) continue;
    const score = ressemblance(titre, r.trackName);
    const memeEmission = !nom || ressemblance(nom, r.collectionName ?? "") >= 0.5 || ressemblance(r.collectionName ?? "", nom) >= 0.5;
    if (score >= 0.6 && memeEmission && (!meilleur || score > meilleur.score)) meilleur = { url: r.episodeUrl, score };
  }
  return meilleur?.url ?? null;
}

export const DIFFICULTES = ["Accessible", "Demande de l'attention", "Pointu"] as const;

export type FicheEcoute = {
  en_bref: string;
  idees_cles: string[];
  capacites: { libelle: string; pourquoi: string }[];
  carcans: { libelle: string; pourquoi: string }[];
  freins: { libelle: string; pourquoi: string }[];
  questions: { libelle: string; pourquoi: string }[];
  hors_cases: string[];
  difficulte: string;
  difficulte_pourquoi: string;
};

const chaine = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Garde seulement les libellés qui existent mot pour mot dans la liste (ou dont le code existe, pour les capacités). */
function reconnus(v: unknown, liste: string[]): { libelle: string; pourquoi: string }[] {
  if (!Array.isArray(v)) return [];
  const vus = new Set<string>();
  const garde: { libelle: string; pourquoi: string }[] = [];
  for (const x of v) {
    const brut = chaine((x as { libelle?: unknown })?.libelle);
    const exact = liste.find((l) => l === brut) ?? liste.find((l) => brut && l.startsWith(`${brut.split(" ")[0]} `) && /\d/.test(brut.split(" ")[0]));
    if (!exact || vus.has(exact)) continue;
    vus.add(exact);
    garde.push({ libelle: exact, pourquoi: chaine((x as { pourquoi?: unknown })?.pourquoi) });
  }
  return garde;
}

/** Lit la fiche rendue par Claude, et ne garde que ce qui tient dans nos listes. */
export function lireFiche(j: unknown, reperes: Reperes): { ok: true; fiche: FicheEcoute } | { ok: false; raison: string } {
  if (!j || typeof j !== "object") return { ok: false, raison: "réponse illisible" };
  const o = j as Record<string, unknown>;
  if (chaine(o.erreur)) return { ok: false, raison: `transcription insuffisante : ${chaine(o.erreur)}` };
  const idees = Array.isArray(o.idees_cles) ? o.idees_cles.map(chaine).filter(Boolean) : [];
  if (!chaine(o.en_bref) || idees.length < 3) return { ok: false, raison: "champs manquants" };
  const difficulte = DIFFICULTES.find((d) => d === chaine(o.difficulte));
  if (!difficulte) return { ok: false, raison: "difficulté hors liste" };
  return {
    ok: true,
    fiche: {
      en_bref: chaine(o.en_bref),
      idees_cles: idees.slice(0, 5),
      capacites: reconnus(o.capacites, reperes.capacites).slice(0, 3),
      carcans: reconnus(o.carcans, reperes.carcans).slice(0, 4),
      freins: reconnus(o.freins, reperes.freins).slice(0, 4),
      questions: reconnus(o.questions, reperes.questions).slice(0, 4),
      hors_cases: Array.isArray(o.hors_cases) ? o.hors_cases.map(chaine).filter(Boolean).slice(0, 5) : [],
      difficulte,
      difficulte_pourquoi: chaine(o.difficulte_pourquoi),
    },
  };
}

/** Ce qui s'écrit dans les quatre colonnes « Fiche » d'Airtable. */
export function mettreEnForme(f: FicheEcoute): { idees: string; travaille: string; horsCases: string; difficulte: string } {
  const bloc = (titre: string, lignes: { libelle: string; pourquoi: string }[]) =>
    `${titre}\n${lignes.length ? lignes.map((l) => `- ${l.libelle}${l.pourquoi ? ` : ${l.pourquoi}` : ""}`).join("\n") : "- rien de net dans cet épisode"}`;
  return {
    idees: `${f.en_bref}\n\n${f.idees_cles.map((i, n) => `${n + 1}. ${i}`).join("\n")}`,
    travaille: [bloc("CAPACITÉS", f.capacites), bloc("CARCANS", f.carcans), bloc("FREINS", f.freins), bloc("QUESTIONS", f.questions)].join("\n\n"),
    horsCases: f.hors_cases.length ? f.hors_cases.map((h) => `- ${h}`).join("\n") : "Rien : tout ce que l'épisode travaille tient dans nos listes.",
    difficulte: `${f.difficulte}${f.difficulte_pourquoi ? ` : ${f.difficulte_pourquoi}` : ""}`,
  };
}

/** Les règles d'écriture, vérifiées avant d'écrire dans Airtable. */
export function verifierFiche(f: FicheEcoute, transcription: string): { ok: true } | { ok: false; raison: string } {
  const e = mettreEnForme(f);
  const tout = [e.idees, e.travaille, e.horsCases, e.difficulte].join("\n");
  if (/[—–]/.test(tout)) return { ok: false, raison: "tiret cadratin" };
  // Ces podcasts ne sont pas les nôtres : on reformule, on ne recopie pas.
  const copie = suiteRecopiee([f.en_bref, ...f.idees_cles, ...f.hors_cases].join("\n"), transcription, 13);
  if (copie) return { ok: false, raison: `plus de douze mots recopiés de la transcription (« ${copie} »)` };
  return { ok: true };
}

/** « 47 min » à partir d'un nombre de secondes. */
export const enMinutes = (secondes: number) => `${Math.max(1, Math.round(secondes / 60))} min`;
