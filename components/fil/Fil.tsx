import Link from "next/link";
import type { EtapeSemaine } from "@/lib/semaines/etapes-semaine";
import { indexMaintenant, reperePage, type SegmentSemaine } from "@/lib/semaines/fil-ariane";
import m from "@/components/mouvement.module.css";
import styles from "./fil.module.css";

/** La ligne de repère : trois niveaux, toujours dans cet ordre (le mois, la semaine, l'étape). */
function Repere({ niveaux }: { niveaux: string[] }) {
  return (
    <nav aria-label="Où tu en es" className={styles.repere}>
      {niveaux.map((t, i) => (
        <span key={i} className={i === niveaux.length - 1 ? styles.repereFin : undefined} aria-current={i === niveaux.length - 1 ? "step" : undefined}>
          {t}
          {i < niveaux.length - 1 ? (
            <span aria-hidden="true" className={styles.chevron}>
              ›
            </span>
          ) : null}
        </span>
      ))}
    </nav>
  );
}

const Coche = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3 8.5l3.2 3.2L13 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Sur Mon chemin (maquettes Fil-chemin, D-Fil-chemin) : la ligne de repère, le titre de la semaine, les étapes en
 * liste numérotée reliées par un trait (faites : coche ; « Maintenant » : le seul bouton plein ; ensuite : pointillés),
 * puis le mois en quatre segments et la date de la suite. L'ordre est conseillé : toutes les étapes restent cliquables.
 */
export function FilDuChemin({
  mois,
  queteNom,
  dansLeMois,
  titre,
  etapes,
  segments,
  suite,
  allege,
  bonus = null,
}: {
  mois: number;
  queteNom: string;
  dansLeMois: number;
  titre: string;
  etapes: EtapeSemaine[];
  segments: SegmentSemaine[];
  /** « La semaine 4 s'ouvre lundi 30 novembre. », ou null. */
  suite: { avant: string; date: string } | null;
  allege: string | null;
  /** Le détour de la halte, en bonus : jamais numéroté, jamais compté comme une étape (retour du 29 novembre). */
  bonus?: { titre: string; href: string } | null;
}) {
  const ici = indexMaintenant(etapes);
  const titreSemaine = `Cette semaine : ${titre}${/[.!?…»]$/.test(titre) ? "" : "."}`;
  return (
    <section className={styles.chemin} aria-labelledby="cette-semaine">
      <div className={styles.tete}>
        <Repere
          niveaux={[`Mois ${mois} · ${queteNom}`, `Semaine ${dansLeMois} sur 4`, ici >= 0 ? `Étape ${ici + 1} sur ${etapes.length}` : "Toutes les étapes faites"]}
        />
        <h1 id="cette-semaine" className={styles.titre}>
          {titreSemaine}
        </h1>
        {allege ? <p className={styles.allege}>{allege}</p> : null}
      </div>

      <ol className={styles.etapes}>
        {etapes.map((e, i) => {
          const faite = e.etat === "faite";
          const maintenant = i === ici;
          const derniere = i === etapes.length - 1;
          return (
            <li key={e.cle} className={styles.etape}>
              <div className={styles.rail} aria-hidden="true">
                <span className={`${styles.rond} ${faite ? styles.rondFait : maintenant ? `${styles.rondIci} ${m.pouls}` : styles.rondApres}`}>{faite ? <Coche /> : i + 1}</span>
                {derniere ? null : <i className={`${styles.trait} ${faite ? styles.traitFait : ""}`} />}
              </div>
              {maintenant ? (
                <div className={`${styles.maintenant} ${m.monte}`}>
                  <span className={styles.maintenantMot}>Maintenant</span>
                  <span className={styles.maintenantTitre}>{e.libelle}</span>
                  {e.sous ? <span className={styles.sous}>En guide cette semaine : {e.sous}</span> : null}
                  {e.droite ? <span className={styles.detail}>{e.droite}</span> : null}
                  <Link href={e.href} className="bouton">
                    {e.action}
                  </Link>
                </div>
              ) : (
                <Link href={e.href} className={`${styles.ligne} ${faite ? styles.ligneFaite : ""}`}>
                  <span className={styles.nom}>
                    {e.libelle}
                    <span className="sr-only"> ({faite ? "fait" : "ensuite"})</span>
                  </span>
                  {e.sous ? <span className={styles.sous}>En guide cette semaine : {e.sous}</span> : null}
                  {e.droite || !faite ? <span className={styles.detail}>{faite ? e.droite : `Ensuite${e.droite ? ` · ${e.droite}` : ""}`}</span> : null}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      {bonus ? (
        <Link href={bonus.href} className={styles.bonus}>
          <span className={styles.bonusMot}>En plus, si tu veux</span>
          <span className={styles.bonusNom}>Un détour : {bonus.titre}</span>
        </Link>
      ) : null}

      <div className={styles.mois}>
        <div className={styles.segments} aria-label="Le mois en quatre semaines" role="list">
          {segments.map((s) => {
            const contenu = (
              <>
                <i
                  className={styles.barre}
                  style={{
                    background:
                      s.etat === "en_cours"
                        ? `linear-gradient(90deg, var(--rouge) ${Math.round(s.rempli * 100)}%, var(--rose) ${Math.round(s.rempli * 100)}%)`
                        : s.etat === "avenir"
                          ? "var(--rose)"
                          : "var(--rouge)",
                    opacity: s.etat === "a_reprendre" ? 0.5 : 1,
                  }}
                />
                <span className={`${styles.segNom} ${s.etat === "en_cours" ? styles.segIci : ""}`}>Semaine {s.dansLeMois}</span>
                <span className={styles.segTexte}>{s.texte}</span>
              </>
            );
            return s.etat === "faite" || s.etat === "a_reprendre" ? (
              <Link key={s.n} href={`/semaine/${s.n}`} className={styles.segment} role="listitem">
                {contenu}
              </Link>
            ) : (
              <div key={s.n} className={styles.segment} role="listitem" aria-current={s.etat === "en_cours" ? "step" : undefined}>
                {contenu}
              </div>
            );
          })}
        </div>
        <p className={styles.phrase}>
          Tu peux faire les étapes dans l&apos;ordre que tu veux.
          {suite ? (
            <>
              {" "}
              {suite.avant} <strong>{suite.date}</strong>.
            </>
          ) : null}
        </p>
      </div>
    </section>
  );
}

/** En haut d'une page du chemin (maquette Fil-dedans) : « ‹ Mon chemin », la ligne de repère, les étapes en petits segments. */
export function FilEnHaut({ queteNom, dansLeMois, etapes, ici }: { queteNom: string; dansLeMois: number; etapes: EtapeSemaine[]; ici: string[] }) {
  const r = reperePage(etapes, ici);
  return (
    <div className={styles.enHaut}>
      <Link href="/chemin" className={styles.retour}>
        ‹ Mon chemin
      </Link>
      <Repere niveaux={[queteNom, `Semaine ${dansLeMois}`, `Étape ${r.numero} sur ${r.total}`]} />
      <div className={styles.petitsSegments} aria-hidden="true">
        {etapes.map((e, i) => (
          <i key={e.cle} className={i === r.numero - 1 ? styles.petitIci : e.etat === "faite" ? styles.petitFait : styles.petitApres} />
        ))}
      </div>
    </div>
  );
}

/** En bas d'une page du chemin : « Ensuite, étape 4 sur 4 : Tirer le fil », ou « Retour à mon chemin » à la dernière. */
export function FilEnBas({ etapes, ici }: { etapes: EtapeSemaine[]; ici: string[] }) {
  const r = reperePage(etapes, ici);
  return (
    <div className={styles.enBasCadre}>
      <Link href={r.suivante ? r.suivante.etape.href : "/chemin"} className={styles.enBas}>
        <span className={styles.enBasTexte}>
          {r.suivante ? (
            <>
              <span className={styles.enBasPetit}>
                Ensuite, étape {r.suivante.numero} sur {r.total}
              </span>
              <span className={styles.enBasNom}>{r.suivante.etape.libelle}</span>
            </>
          ) : (
            <span className={styles.enBasNom}>Retour à mon chemin</span>
          )}
        </span>
        <span aria-hidden="true" className={styles.enBasFleche}>
          ›
        </span>
      </Link>
    </div>
  );
}
