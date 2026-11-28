import { describe, expect, it } from "vitest";
import { questionsApres, versionLongue } from "./contenu";

describe("les questions après un contenu", () => {
  it("version courte pour tous, version longue si bousculante ou au mois 3", () => {
    expect(questionsApres("ecouter", versionLongue("douce", 0)).map((q) => q.texte)).toEqual([
      "La phrase que tu as envie de noter.",
      "À qui as-tu pensé en écoutant ?",
    ]);
    expect(questionsApres("lire", versionLongue("bousculante", 0)).map((q) => q.texte)).toEqual([
      "La phrase que tu as envie de noter.",
      "Dans ton corps, où est-ce que ça a réagi ?",
      "À qui as-tu pensé en lisant ?",
    ]);
    expect(versionLongue(null, 2)).toBe(true);
    expect(versionLongue("franche", 1)).toBe(false);
  });

  it("les deux questions propres au contenu remplacent « La phrase », « À qui » reste en dernier sous son code", () => {
    const q = questionsApres("ecouter", false, ["Question A ?", "Question B ?"]);
    expect(q.map((x) => [x.texte, x.code])).toEqual([
      ["Question A ?", "carnet:4"],
      ["Question B ?", "carnet:5"],
      ["À qui as-tu pensé en écoutant ?", "carnet:2"],
    ]);
    expect(questionsApres("ecouter", true, ["A ?", "B ?"]).map((x) => x.code)).toEqual(["carnet:4", "carnet:5", "carnet:3", "carnet:2"]);
    // Une seule question : on garde les questions générales.
    expect(questionsApres("ecouter", false, ["A ?"])[0].code).toBe("carnet:1");
  });
});
