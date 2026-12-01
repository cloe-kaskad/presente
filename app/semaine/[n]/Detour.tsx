"use client";

import { useState } from "react";
import styles from "./vivre.module.css";

export type DetourAffiche = {
  titre: string;
  phrase: string;
  texte: string;
  autrice: string;
  source: string;
  audio: string | null;
  duree: number | null;
  synthese: boolean;
  lien: string | null;
  integral: string;
  pourquoi: string;
};

/** « de Virginia Woolf », « d'Annie Ernaux ». */
const deLAutrice = (nom: string) => (/^[aeiouyàâéèêëîïôûh]/i.test(nom) ? `d'${nom}` : `de ${nom}`);
const paragraphes = (t: string) => t.split(/\n\s*\n/).filter(Boolean);

/**
 * Le détour : un plus dans la halte, rien d'obligatoire, aucune étape.
 * Retour de Cloé (1er décembre) : d'abord pourquoi ce détour et ce qu'on trouvera dans le texte ; puis le texte
 * de l'autrice en entier, une seule proposition ; puis, pour aller plus loin, l'épisode qui l'explique.
 */
export function Detour({ detour }: { detour: DetourAffiche }) {
  const [entier, setEntier] = useState(false);
  const minutes = detour.integral ? Math.max(1, Math.round(detour.integral.split(/\s+/).length / 200)) : null;
  const deElle = deLAutrice(detour.autrice || "l'autrice");
  // Ni texte entier ni lien : on garde notre texte court, pour ne pas laisser le détour vide.
  const sansTexteEntier = !detour.integral && !detour.lien;
  return (
    <section className={styles.detour} aria-labelledby="detour">
      <div className={styles.detourTete}>
        <span className={styles.etiquette}>
          <span className={styles.slash}>/</span> Un détour, si tu veux
        </span>
        <span className={styles.detourPlus}>en plus</span>
      </div>
      <h2 id="detour" className={styles.detourTitre}>
        {detour.titre}
      </h2>

      {/* 1. Pourquoi ce détour, et ce qu'on trouvera dans le texte */}
      {detour.pourquoi ? (
        <div className={styles.detourPourquoi}>
          {paragraphes(detour.pourquoi).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      ) : detour.phrase ? (
        <p className={styles.detourPhrase}>{detour.phrase}</p>
      ) : null}

      {/* 2. Le texte de l'autrice, en entier : la seule proposition de lecture */}
      {detour.integral ? (
        <>
          <button type="button" className={`bouton ${styles.detourBouton}`} onClick={() => setEntier(!entier)} aria-expanded={entier}>
            {entier ? "Replier le texte" : `Lire le texte ${deElle} · ${minutes} minutes`}
          </button>
          {entier ? (
            <div className={`${styles.detourTexte} ${styles.detourIntegral}`}>
              {paragraphes(detour.integral).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <span className={styles.detourSource}>
                {detour.autrice}
                {detour.source ? `, ${detour.source}` : ""}.
              </span>
            </div>
          ) : null}
        </>
      ) : detour.lien ? (
        <a href={detour.lien} target="_blank" rel="noopener noreferrer" className={`bouton ${styles.detourBouton}`}>
          Lire le texte {deElle} ›
        </a>
      ) : sansTexteEntier && detour.texte ? (
        <div className={styles.detourTexte}>
          {paragraphes(detour.texte).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {detour.autrice ? (
            <span className={styles.detourSource}>
              D&apos;après {detour.autrice}
              {detour.source ? `, ${detour.source}` : ""}.
            </span>
          ) : null}
        </div>
      ) : null}

      {/* 3. Pour aller plus loin : l'épisode qui explique le texte */}
      {detour.audio ? (
        <div className={styles.detourLecteur}>
          <span className={styles.detourEcouter}>Pour aller plus loin</span>
          <p className={styles.detourExplique}>
            Un épisode{detour.duree ? ` de ${detour.duree} minutes` : ""} qui explique le texte {deElle}, pour mieux le comprendre et le garder avec
            toi. À écouter après ta lecture, ou à la place si tu n&apos;as pas le temps de lire.
          </p>
          <audio controls preload="none" src={detour.audio} />
          {detour.synthese ? (
            <span className={styles.detourNote}>Épisode généré avec une voix de synthèse, à partir de textes choisis par Présente !.</span>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
