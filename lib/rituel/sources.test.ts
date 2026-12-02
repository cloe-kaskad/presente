import { describe, expect, it } from "vitest";
import { sourceAutorisee } from "./sources";

describe("« À lire aujourd'hui » : seulement les sept médias choisis", () => {
  it("accepte les sept médias, sous-domaines compris", () => {
    expect(sourceAutorisee("https://www.slate.fr/story/167633/femmes-oubliees")).toBe(true);
    expect(sourceAutorisee("https://www.franceinfo.fr/societe/droits-des-femmes/x.html")).toBe(true);
    expect(sourceAutorisee("https://telo-media.com/article")).toBe(true);
    expect(sourceAutorisee("https://le-filtre.fr/un-film")).toBe(true);
    expect(sourceAutorisee("https://www.madmoizelle.com/x")).toBe(true);
  });
  it("refuse les autres, et les imitations", () => {
    expect(sourceAutorisee("https://www.lesnouvellesnews.fr/cinema")).toBe(false);
    expect(sourceAutorisee("https://slate.fr.exemple.com/x")).toBe(false);
    expect(sourceAutorisee("https://faux-slate.fr/x")).toBe(false);
    expect(sourceAutorisee("pas une adresse")).toBe(false);
  });
});
