import { describe, expect, it } from "vitest";
import { audioDuFlux, audiosDeLaPage, coutEstime, fluxDeLaPage, lireReponse, suiteRecopiee, transcriptionDeLaPage, verifierEcrit, type Ecrit } from "./preparer";

const phrase = (i: number) => `Voici la phrase numéro ${i} qui parle de salaire et de valeur pour de vrai.`;

describe("la transcription affichée sur la page", () => {
  it("prend les blocs « Speaker », sans les doublons ni les horodatages", () => {
    const blocs = Array.from({ length: 30 }, (_, i) => `<div><p>Speaker #${i % 2}</p><p>00:${String(i).padStart(2, "0")}</p><p>${phrase(i)}</p></div>`).join("");
    const html = `<html><body><nav>Menu</nav>${blocs}${blocs}<footer>© Ausha</footer></body></html>`;
    const t = transcriptionDeLaPage(html)!;
    expect(t.split("\n")).toHaveLength(30);
    expect(t).not.toMatch(/Speaker|00:|Menu|Ausha/);
  });
  it("rien de long : pas de transcription", () => {
    expect(transcriptionDeLaPage("<p>Speaker #0</p><p>Bonjour.</p>")).toBeNull();
    expect(transcriptionDeLaPage("<p>Un épisode sur la valeur.</p>")).toBeNull();
  });
});

describe("trouver l'audio", () => {
  it("dans la page : og:audio, balise audio, lien mp3 dans les données", () => {
    const html = `<meta property="og:audio" content="https://a.fr/1.mp3"><audio src="https://a.fr/2.m4a"></audio><script>{"u":"https:\\/\\/cdn.fr\\/3.mp3?x=1"}</script>`;
    expect(audiosDeLaPage(html)).toEqual(["https://a.fr/1.mp3", "https://a.fr/2.m4a", "https://cdn.fr/3.mp3?x=1"]);
    expect(audiosDeLaPage(`<audio src="https://p.scdn.co/mp3-preview/abc"></audio>`)).toEqual([]);
  });
  it("dans le flux RSS : l'épisode au titre le plus proche", () => {
    expect(fluxDeLaPage(`<link rel="alternate" type="application/rss+xml" href="https://feed.fr/rss">`)).toBe("https://feed.fr/rss");
    const rss = `<rss><item><title>Négocier son salaire</title><enclosure url="https://a.fr/sal.mp3"/></item><item><title><![CDATA[La notion de juste valeur]]></title><enclosure url="https://a.fr/val.mp3"/></item></rss>`;
    expect(audioDuFlux(rss, "Saison 1, épisode 1 : La notion de juste valeur")).toBe("https://a.fr/val.mp3");
    expect(audioDuFlux(rss, "Tout autre chose")).toBeNull();
  });
});

describe("la réponse de Claude", () => {
  const bon: Ecrit = {
    guides: "Insaff El Hassini",
    ce_qu_on_y_entend: "Insaff El Hassini raconte le jour où elle a annoncé un chiffre sans le justifier.",
    question_avant: "Ton dernier salaire : tu l'as demandé, ou accepté ?",
    questions_apres: ["Elle remplace l'excuse par une règle. Quelle excuse te sers-tu le plus ?", "Écris le chiffre que tu n'as jamais osé dire, même pour toi."],
  };
  it("lit le JSON, même entouré de texte", () => {
    const r = lireReponse("```json\n" + JSON.stringify(bon) + "\n```");
    expect(r).toEqual({ ok: true, ecrit: bon });
    expect(lireReponse('{"erreur":"trop court"}')).toMatchObject({ ok: false });
    expect(lireReponse("pas du json")).toMatchObject({ ok: false });
  });
  it("refuse tiret cadratin, mots interdits, textes trop longs, copie de la transcription", () => {
    expect(verifierEcrit(bon, "rien à voir")).toEqual({ ok: true });
    expect(verifierEcrit({ ...bon, question_avant: "Ton salaire — demandé ?" }, "")).toMatchObject({ ok: false });
    expect(verifierEcrit({ ...bon, question_avant: "Qu'est-ce que tu n'oses pas, et vas-tu oser ?" }, "")).toMatchObject({ ok: false });
    expect(verifierEcrit({ ...bon, ce_qu_on_y_entend: "mot ".repeat(70) }, "")).toMatchObject({ ok: false });
    const source = "et là elle annonce un chiffre sans le justifier devant tout le monde ce jour-là";
    expect(verifierEcrit({ ...bon, ce_qu_on_y_entend: "Elle annonce un chiffre sans le justifier devant tout le monde ce jour-là." }, source)).toMatchObject({ ok: false });
    expect(suiteRecopiee("un deux trois", "un deux trois", 9)).toBeNull();
  });
  it("le coût estimé", () => {
    expect(coutEstime(45 * 60, 0.006)).toBe(0.27);
  });
});
