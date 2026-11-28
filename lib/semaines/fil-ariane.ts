/**
 * Le fil d'Ariane (brief V0.13, point 2) : où elle en est, en trois niveaux toujours dans le même ordre
 * (le mois, la semaine, l'étape), et ce qui vient ensuite. L'ordre des étapes est conseillé, pas imposé.
 */
import type { EtapeSemaine } from "./etapes-semaine";

/** « Maintenant » : la première étape qui n'est pas faite (-1 si tout est fait). */
export const indexMaintenant = (etapes: EtapeSemaine[]) => etapes.findIndex((e) => e.etat !== "faite");

export type SegmentSemaine = {
  /** Semaine dans le mois (1 à 4) et numéro sur le chemin (1 à 12). */
  dansLeMois: number;
  n: number;
  etat: "faite" | "en_cours" | "a_reprendre" | "avenir";
  /** « faite », « en cours », « lundi 30 nov. », « à venir ». */
  texte: string;
  /** Pour la semaine en cours : la part des étapes faites (0 à 1). */
  rempli: number;
};

/** Le mois en quatre segments, autour de la semaine en cours. */
export function segmentsDuMois(args: {
  n: number;
  faites: (k: number) => boolean;
  /** La part des étapes faites de la semaine en cours. */
  avancement: number;
  /** « lundi 30 nov. » : quand arrive la semaine suivante, ou null. */
  arriveCourt: string | null;
}): SegmentSemaine[] {
  const { n } = args;
  const debut = Math.floor((n - 1) / 4) * 4 + 1;
  return [0, 1, 2, 3].map((i) => {
    const k = debut + i;
    if (k < n) {
      const fait = args.faites(k);
      return { dansLeMois: i + 1, n: k, etat: fait ? "faite" : "a_reprendre", texte: fait ? "faite" : "à reprendre", rempli: 1 };
    }
    if (k === n) return { dansLeMois: i + 1, n: k, etat: "en_cours", texte: "en cours", rempli: Math.max(0, Math.min(1, args.avancement)) };
    return { dansLeMois: i + 1, n: k, etat: "avenir", texte: k === n + 1 && args.arriveCourt ? args.arriveCourt : "à venir", rempli: 0 };
  });
}

/**
 * Dans une page du chemin : quelle étape elle est (« Étape 3 sur 4 ») et quelle est la suivante, hors de cette page.
 * `ici` : les étapes que la page contient (la page de la semaine porte à la fois le contenu et le carnet, par exemple).
 */
export function reperePage(etapes: EtapeSemaine[], ici: string[]): { numero: number; total: number; suivante: { etape: EtapeSemaine; numero: number } | null } {
  const miennes = etapes.map((e, i) => ({ e, i })).filter(({ e }) => ici.includes(e.cle));
  const courante = miennes.find(({ e }) => e.etat !== "faite") ?? miennes[miennes.length - 1];
  const i = courante ? courante.i : 0;
  const j = etapes.findIndex((e, k) => k > i && !ici.includes(e.cle));
  return { numero: i + 1, total: etapes.length, suivante: j >= 0 ? { etape: etapes[j], numero: j + 1 } : null };
}

const MOIS_COURTS: Record<string, string> = {
  janvier: "janv.", février: "févr.", mars: "mars", avril: "avr.", mai: "mai", juin: "juin",
  juillet: "juil.", août: "août", septembre: "sept.", octobre: "oct.", novembre: "nov.", décembre: "déc.",
};
/** « lundi 30 novembre » devient « lundi 30 nov. » pour les petits segments. */
export function dateCourte(enLettres: string): string {
  return enLettres.replace(/(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)/, (m) => MOIS_COURTS[m]);
}
