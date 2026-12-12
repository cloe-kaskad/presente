import { describe, expect, it } from "vitest";
import { choisirEpisode, enMinutes, lienApple, lireFiche, mettreEnForme, reperesDeLaQuete, ressemblance, sansParentheses, verifierFiche, type Reperes } from "./guides";

const reperes: Reperes = {
  capacites: ["VO1 Savoir dire non", "VO6 Dire un désaccord, tenir un conflit"],
  carcans: ["VO « Sois sage »"],
  freins: ["VO Se sentir illégitime"],
  questions: ["VO Déranger : quelle phrase ravales-tu le plus souvent ?"],
};

describe("les repères d'une quête", () => {
  it("ne garde que les libellés de la quête", () => {
    const r = reperesDeLaQuete("VO", { capacites: ["AR1 Connaître sa valeur", "VO1 Savoir dire non", "pas select"], carcans: ["VO « Sois sage »", "EM La colère interdite"], freins: [], questions: ["VO Lettre : écrire une lettre à quelqu'un"] });
    expect(r).toEqual({ capacites: ["VO1 Savoir dire non"], carcans: ["VO « Sois sage »"], freins: [], questions: ["VO Lettre : écrire une lettre à quelqu'un"] });
  });
});

describe("retrouver le bon épisode", () => {
  it("lit un lien Apple Podcasts", () => {
    expect(lienApple("https://podcasts.apple.com/fr/podcast/le-trac/id1447653027?i=1000427138379")).toEqual({ emission: "1447653027", episode: "1000427138379" });
    expect(lienApple("https://podcasts.apple.com/fr/podcast/emotions/id1447653027")).toBeNull();
    expect(lienApple("https://open.spotify.com/episode/abc")).toBeNull();
  });
  it("mesure la ressemblance de deux titres", () => {
    expect(ressemblance("Tenir sa langue, rencontre avec Julie Abbou", "Tenir sa langue - Rencontre avec Julie Abbou")).toBe(1);
    expect(ressemblance("Tenir sa langue", "Notre dignité")).toBe(0);
    expect(sansParentheses("Question Genre (RTS Première)")).toBe("Question Genre");
  });
  it("choisit l'épisode du même titre dans la même émission, jamais un autre", () => {
    const resultats = [
      { trackName: "Tenir sa langue, avec Julie Abbou", collectionName: "Un autre podcast", episodeUrl: "https://x.fr/autre.mp3" },
      { trackName: "Notre dignité - Rencontre avec Nesrine Slaoui", collectionName: "L'Affranchie Podcast", episodeUrl: "https://x.fr/dignite.mp3" },
      { trackName: "Tenir sa langue - Rencontre avec Julie Abbou", collectionName: "L'Affranchie Podcast", episodeUrl: "https://x.fr/langue.mp3" },
    ];
    expect(choisirEpisode(resultats, "Tenir sa langue, rencontre avec Julie Abbou", "L'Affranchie Podcast")).toBe("https://x.fr/langue.mp3");
    expect(choisirEpisode(resultats, "Présentes, rencontre avec Lauren Bastide", "L'Affranchie Podcast")).toBeNull();
  });
});

describe("la fiche d'écoute", () => {
  const brute = {
    en_bref: "Julie parle de la langue.",
    idees_cles: ["Une", "Deux", "Trois", "Quatre", "Cinq", "Six"],
    capacites: [{ libelle: "VO6", pourquoi: "On y apprend à tenir." }, { libelle: "VO9 Inventée", pourquoi: "x" }, { libelle: "VO1 Savoir dire non", pourquoi: "" }],
    carcans: [{ libelle: "VO « Sois sage »", pourquoi: "p" }, { libelle: "EM La colère interdite", pourquoi: "p" }],
    freins: [],
    questions: "rien",
    hors_cases: ["La langue elle-même : il manque une capacité, « Comprendre ce que la langue fait de nous »."],
    difficulte: "Pointu",
    difficulte_pourquoi: "vocabulaire de linguiste",
  };
  it("ne garde que ce qui tient dans nos listes", () => {
    const lu = lireFiche(brute, reperes);
    expect(lu.ok).toBe(true);
    if (!lu.ok) return;
    expect(lu.fiche.idees_cles).toHaveLength(5);
    expect(lu.fiche.capacites.map((c) => c.libelle)).toEqual(["VO6 Dire un désaccord, tenir un conflit", "VO1 Savoir dire non"]);
    expect(lu.fiche.carcans.map((c) => c.libelle)).toEqual(["VO « Sois sage »"]);
    expect(lu.fiche.questions).toEqual([]);
    const mise = mettreEnForme(lu.fiche);
    expect(mise.idees).toContain("1. Une");
    expect(mise.travaille).toContain("FREINS\n- rien de net dans cet épisode");
    expect(mise.difficulte).toBe("Pointu : vocabulaire de linguiste");
  });
  it("refuse une réponse vide, une erreur, une difficulté inventée", () => {
    expect(lireFiche(undefined, reperes).ok).toBe(false);
    expect(lireFiche({ erreur: "Ce n'est pas le bon épisode." }, reperes)).toEqual({ ok: false, raison: "transcription insuffisante : Ce n'est pas le bon épisode." });
    expect(lireFiche({ ...brute, difficulte: "Moyen" }, reperes).ok).toBe(false);
  });
  it("refuse le tiret cadratin et les longues phrases recopiées", () => {
    const lu = lireFiche(brute, reperes);
    if (!lu.ok) throw new Error("fiche illisible");
    expect(verifierFiche(lu.fiche, "un texte sans rapport").ok).toBe(true);
    expect(verifierFiche({ ...lu.fiche, en_bref: "Julie — linguiste." }, "x").ok).toBe(false);
    const longue = "elle explique que la langue française a été masculinisée au dix-septième siècle par des grammairiens";
    expect(verifierFiche({ ...lu.fiche, idees_cles: [longue] }, `Bonjour. Et ${longue} très sûrs d'eux.`).ok).toBe(false);
  });
  it("écrit une durée lisible", () => {
    expect(enMinutes(2820.4)).toBe("47 min");
  });
});
