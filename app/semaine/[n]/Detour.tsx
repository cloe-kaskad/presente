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
};

/** Le détour : un plus dans la halte. L'épisode d'abord, le texte replié. Rien d'obligatoire, aucune étape. */
export function Detour({ detour }: { detour: DetourAffiche }) {
  const [ouvert, setOuvert] = useState(!detour.audio);
  const paragraphes = detour.texte.split(/\n\s*\n/).filter(Boolean);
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
      {detour.phrase ? <p className={styles.detourPhrase}>{detour.phrase}</p> : null}
      {detour.audio ? (
        <div className={styles.detourLecteur}>
          <span className={styles.detourEcouter}>Écouter l&apos;épisode{detour.duree ? ` · ${detour.duree} minutes` : ""}</span>
          <audio controls preload="none" src={detour.audio} />
          {detour.synthese ? (
            <span className={styles.detourNote}>Épisode généré avec une voix de synthèse, à partir de textes choisis par Présente !.</span>
          ) : null}
        </div>
      ) : null}
      {detour.texte ? (
        <>
          {ouvert ? (
            <div className={styles.detourTexte}>
              {paragraphes.map((p, i) => (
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
          {detour.audio ? (
            <button type="button" className={styles.detourLien} onClick={() => setOuvert(!ouvert)} aria-expanded={ouvert}>
              {ouvert ? "Replier le texte" : "Lire le texte (2 minutes)"}
            </button>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
