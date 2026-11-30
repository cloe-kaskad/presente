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
};

/** « de Virginia Woolf », « d'Annie Ernaux ». */
const deLAutrice = (nom: string) => (/^[aeiouyàâéèêëîïôûh]/i.test(nom) ? `d'${nom}` : `de ${nom}`);
/** Un lien de librairie mène au livre, pas au texte. */
const estUneLibrairie = (url: string) => /placedeslibraires|leslibraires|librairie/i.test(url);

/** Le détour : un plus dans la halte. L'épisode d'abord, le texte replié. Rien d'obligatoire, aucune étape. */
export function Detour({ detour }: { detour: DetourAffiche }) {
  const [ouvert, setOuvert] = useState(!detour.audio);
  const [entier, setEntier] = useState(false);
  const minutes = Math.max(1, Math.round(detour.integral.split(/\s+/).length / 200));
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
      {/* Le texte de l'autrice elle-même (retour du 29 novembre : « je veux la lire, elle ») */}
      {detour.integral ? (
        <>
          <button type="button" className={styles.detourLien} onClick={() => setEntier(!entier)} aria-expanded={entier}>
            {entier ? "Replier son texte" : `Lire le texte ${deLAutrice(detour.autrice)} en entier (${minutes} minutes)`}
          </button>
          {entier ? (
            <div className={`${styles.detourTexte} ${styles.detourIntegral}`}>
              {detour.integral
                .split(/\n\s*\n/)
                .filter(Boolean)
                .map((p, i) => (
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
        <a href={detour.lien} target="_blank" rel="noopener noreferrer" className={styles.detourLien}>
          {estUneLibrairie(detour.lien) ? "Trouver son livre en librairie" : `Lire le texte ${deLAutrice(detour.autrice)} en entier`} ›
        </a>
      ) : null}
    </section>
  );
}
