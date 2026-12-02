/**
 * Les médias autorisés pour « À lire aujourd'hui » (décision de Cloé, 2 décembre).
 * Le choix est fait chaque soir par la tâche « Présente! : l'article de demain » ; le site, lui, refuse
 * tout lien qui n'est pas sur l'un de ces domaines (une sécurité de plus).
 * Le Filtre : seulement sa rubrique culture, ce que la consigne de la tâche précise (l'adresse d'un article ne le dit pas).
 */
export const MEDIAS_AUTORISES = [
  "telo-media.com",
  "slate.fr",
  "franceinfo.fr",
  "revueladeferlante.fr",
  "le-filtre.fr",
  "madmoizelle.com",
  "limportante.fr",
] as const;

export function sourceAutorisee(lien: string): boolean {
  try {
    const u = new URL(lien);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    const hote = u.hostname.toLowerCase();
    return MEDIAS_AUTORISES.some((d) => hote === d || hote.endsWith(`.${d}`));
  } catch {
    return false;
  }
}
