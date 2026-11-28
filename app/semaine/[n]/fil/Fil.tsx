"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ChampCarnet } from "@/components/ChampCarnet";
import m from "@/components/mouvement.module.css";
import type { Fil as DonneesFil } from "@/lib/catalogue/fil";
import { marquerFilLu } from "../../actions";
import styles from "./fil.module.css";

const FOND: Record<string, string> = { idee: styles.rose, chiffre: styles.blanc, regard: styles.bleu, echo: styles.blanc };

/** « Tirer le fil » (maquettes Dossier et D-Dossier, V0.9) : une idée, un chiffre, un regard, un écho. */
type Focus = { capacite: string; contenu: { titre: string; nature: string } | null; exercice: { nom: string; geste: boolean } | null };

/** « Ce fil prolonge le podcast « X » et ton exercice « Y ». » : le lien avec la semaine, sans IA. */
function phraseDuLien(f: Focus): string | null {
  const morceaux = [
    f.contenu ? `${f.contenu.nature} « ${f.contenu.titre} »` : null,
    f.exercice ? `${f.exercice.geste ? "ton geste" : "ton exercice"} « ${f.exercice.nom} »` : null,
  ].filter(Boolean);
  return morceaux.length ? `Ce fil prolonge ${morceaux.join(" et ")}.` : null;
}

export function Fil({ n, surtitre, fil, focus, garde, luLe }: { n: number; surtitre: string; fil: DonneesFil; focus: Focus; garde: string; luLe: number | null }) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();

  return (
    <main className={styles.page}>
      <div className={styles.tete}>
        <Link href="/chemin" className={styles.retour}>
          ← Mon chemin
        </Link>
        <span className={styles.surtitre}>{surtitre}</span>
        <h1 className={styles.titre}>{fil.titre}</h1>
        {fil.chapo ? <p className={styles.chapo}>{fil.chapo}</p> : null}
        {/* Le focus de la semaine : la capacité travaillée, et le lien avec le contenu et l'exercice */}
        <div className={styles.focus}>
          <span className={styles.focusEtiquette}>Ce que tu travailles cette semaine</span>
          <span className={styles.focusCapacite}>{focus.capacite}</span>
          {phraseDuLien(focus) ? <p className={styles.focusLien}>{phraseDuLien(focus)}</p> : null}
        </div>
      </div>

      <div className={styles.blocs}>
        {fil.blocs.map((b, i) => (
          <section key={b.cle} className={`${styles.bloc} ${FOND[b.cle]} ${m.monte}`} style={{ animationDelay: `${0.1 + i * 0.09}s` }} aria-labelledby={`fil-${b.cle}`}>
            <span className={styles.etiquette}>{b.etiquette}</span>
            {b.titre ? (
              <h2 id={`fil-${b.cle}`} className={styles.blocTitre}>
                {b.titre}
              </h2>
            ) : null}
            {b.texte ? <p className={styles.texte}>{b.texte}</p> : null}
            {b.source ? (
              b.lien ? (
                <a href={b.lien} target="_blank" rel="noopener noreferrer" className={styles.source}>
                  {b.source}
                  <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span>
                </a>
              ) : (
                <span className={styles.source}>{b.source}</span>
              )
            ) : null}
          </section>
        ))}
      </div>

      {/* « À lire ensuite » : un livre d'autrice qui prolonge la semaine (idée de Stéphanie, 28 novembre) */}
      {fil.aLire ? (
        <section className={styles.aLire} aria-labelledby="a-lire">
          <span className={styles.etiquette}>À lire ensuite</span>
          <h2 id="a-lire" className={styles.aLireTitre}>
            {fil.aLire.titre}
          </h2>
          <span className={styles.aLireAutrice}>
            {[fil.aLire.type, fil.aLire.autrice].filter(Boolean).join(" · ")}
          </span>
          {fil.aLire.descriptif ? <p className={styles.texte}>{fil.aLire.descriptif}</p> : null}
          {fil.aLire.lien ? (
            <a href={fil.aLire.lien} target="_blank" rel="noopener noreferrer" className={`bouton ${styles.aLireBouton}`}>
              Où le trouver<span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span>
            </a>
          ) : null}
        </section>
      ) : null}

      <section className={styles.fin} aria-label="Ce que tu en gardes">
        <ChampCarnet
          semaine={n}
          type="carnet"
          code={`s${n}:fil`}
          question="Ce que tu en gardes, en une ligne."
          libelle="Ce que tu en gardes, en une ligne. (facultatif)"
          placeholder="Ça ira dans ton carnet."
          initial={garde}
          ligne
        />
        <div className={styles.actions}>
          <button
            type="button"
            className="bouton"
            disabled={enCours}
            onClick={() =>
              demarrer(async () => {
                await marquerFilLu(n).catch(() => null);
                router.push("/chemin");
              })
            }
          >
            {luLe ? "C'est lu, retour à mon chemin" : "C'est lu"}
          </button>
          <span className={styles.aide}>Tu pourras y revenir depuis ton chemin.</span>
        </div>
      </section>
    </main>
  );
}
