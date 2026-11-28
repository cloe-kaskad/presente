import { describe, expect, it } from "vitest";
import type { EtapeSemaine } from "./etapes-semaine";
import { dateCourte, indexMaintenant, reperePage, segmentsDuMois } from "./fil-ariane";

const E = (cle: string, etat: EtapeSemaine["etat"]): EtapeSemaine => ({ cle, libelle: cle, etat, droite: "", href: `/${cle}`, action: cle });

describe("le fil d'Ariane", () => {
  const semaine = [E("contenu", "faite"), E("carnet", "faite"), E("exercice", "en_cours"), E("fil", "a_faire")];
  it("« Maintenant » : la première étape non faite", () => {
    expect(indexMaintenant(semaine)).toBe(2);
    expect(indexMaintenant(semaine.map((e) => ({ ...e, etat: "faite" as const })))).toBe(-1);
  });
  it("dans une page : son étape et la suivante, hors de la page", () => {
    expect(reperePage(semaine, ["contenu", "carnet"])).toMatchObject({ numero: 2, total: 4, suivante: { numero: 3 } });
    expect(reperePage(semaine, ["exercice"]).suivante?.etape.cle).toBe("fil");
    expect(reperePage(semaine, ["fil"]).suivante).toBeNull();
    const monde = [E("episode", "a_faire"), E("questions", "a_faire"), E("pause", "a_faire"), E("palier", "a_faire")];
    expect(reperePage(monde, ["episode", "questions", "palier"]).suivante?.etape.cle).toBe("pause");
    expect(reperePage(monde, ["pause"]).suivante?.etape.cle).toBe("palier");
  });
  it("le mois en quatre segments", () => {
    const s = segmentsDuMois({ n: 7, faites: (k) => k === 5, avancement: 0.5, arriveCourt: "lundi 30 nov." });
    expect(s.map((x) => [x.n, x.etat, x.texte])).toEqual([
      [5, "faite", "faite"],
      [6, "a_reprendre", "à reprendre"],
      [7, "en_cours", "en cours"],
      [8, "avenir", "lundi 30 nov."],
    ]);
    expect(segmentsDuMois({ n: 1, faites: () => false, avancement: 0, arriveCourt: null })[3].texte).toBe("à venir");
  });
  it("les dates courtes", () => {
    expect(dateCourte("lundi 30 novembre")).toBe("lundi 30 nov.");
    expect(dateCourte("mardi 1er décembre")).toBe("mardi 1er déc.");
  });
});
