import Link from "next/link";
import { allerALaFinTest, interesseeParLeCercle, proposerBuddyTest, rechercheLenteTest, rencontrer, repondreProposition, trouverMaBuddyTest } from "@/app/a-deux/actions";
import { CestNote } from "@/components/CestNote";
import { TEXTES_A_DEUX as T } from "@/lib/buddy/textes";
import { MODE_TEST } from "@/lib/mode-test";
import { codeReponse, demandeLe, etatBuddy, finDuCheminADeux, plusTard, rechercheLongue } from "@/lib/buddy/etat";
import { INES } from "@/lib/buddy/profil-test";
import { DeuxBoules } from "@/app/a-deux/Duo";
import { prenomAffiche } from "@/lib/chemin/textes";
import { estEquipe, estTesteuse } from "@/lib/equipe";
import { surpriseArrivee, surpriseOuverte } from "@/lib/surprise/quand";
import { declencherSurprise, ouvrirLaSuite, revenirAuDebut, revenirAuStadeReel } from "./actions";
import { noter } from "@/lib/mesure/noter";
import { redirect } from "next/navigation";
import { BarreEspace } from "@/components/BarreEspace";
import { TraceDuMois } from "@/components/TraceDuMois";
import m from "@/components/mouvement.module.css";
import { choixDuMois, profilDeChoix, retoursDuCarnet } from "@/lib/catalogue/semaines";
import { chargerChemin, ouvrirEspace, suivreLeCalendrier } from "@/lib/chemin/donnees";
import { semainesDuMois } from "@/lib/chemin/textes";
import { carteEcrite, chargerTextesCarte } from "@/lib/moteur/carte";
import { MONDE, QUETE, libelleCapacite } from "@/lib/questionnaire/contenu";
import { chargerReponses } from "@/lib/questionnaire/donnees";
import { citationDuJour, dateEnLettres, jourAParis, plusJours } from "@/lib/rituel/citations";
import { troisJoursLourds } from "@/lib/rituel/humeurs";
import { articleDuJour, questionCherie } from "@/lib/rituel/airtable";
import { chargerHumeurs, chargerMesMots } from "@/lib/rituel/donnees";
import { echoDuJour } from "@/lib/rituel/echo";
import { candidatsEcho } from "@/lib/rituel/echo-donnees";
import { chargerCatalogue } from "@/lib/catalogue/airtable";
import { tirerLeFil } from "@/lib/catalogue/fil";
import { guideDeLaSemaine } from "@/lib/catalogue/guides";
import { detourDeLaQuete } from "@/lib/catalogue/detours";
import { chargerCarnet } from "@/lib/semaines/carnet";
import { exercicesDuChemin } from "@/lib/semaines/exercice";
import { arriveeApres, semaineFaite } from "@/lib/semaines/calendrier";
import { ecouteLe } from "@/lib/semaines/ecoute";
import { etapesDeLaSemaine } from "@/lib/semaines/etapes-semaine";
import { enLettres, etapesFaitesDuMois } from "@/lib/semaines/etapes";
import { createClient } from "@/lib/supabase/server";
import { Article } from "./Article";
import { Echo } from "./Echo";
import { QuestionCherie } from "./QuestionCherie";
import { Humeur } from "./Humeur";
import { FilDuChemin } from "@/components/fil/Fil";
import { dateCourte, segmentsDuMois } from "@/lib/semaines/fil-ariane";
import { MesExercices } from "./MesExercices";
import styles from "./espace.module.css";

export const metadata = { title: "Mon espace · Présente !" };

export default async function MonEspace() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const chemin = await chargerChemin(supabase);
  if (!chemin) redirect("/questionnaire");
  await suivreLeCalendrier(supabase, chemin);
  // Une visite par jour au plus (la base refuse le doublon).
  await noter(supabase, "visite", { pathId: chemin.id, semaine: chemin.semaine });

  const aujourdhui = jourAParis();
  const [{ data: profil }, reponses, textesCarte, humeurs, mesMots] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .maybeSingle(),
    chargerReponses(supabase, 1),
    chargerTextesCarte(supabase, chemin.id),
    chargerHumeurs(supabase, plusJours(aujourdhui, -3)),
    chargerMesMots(supabase),
  ]);
  if (profil?.detresse_le) redirect("/quand-ca-ne-va-pas");
  if (!carteEcrite(textesCarte, chemin)) redirect("/carte/trace");
  await ouvrirEspace(supabase, chemin);
  const humeurDuJour = humeurs.find((h) => h.jour === aujourdhui);

  // L'écho du carnet : une de ses réponses d'il y a au moins dix jours, choisie par la date.
  const [candidats, carnet, qc, article, { catalogue }] = await Promise.all([
    candidatsEcho(supabase, reponses),
    chargerCarnet(supabase),
    questionCherie(),
    articleDuJour(aujourdhui),
    chargerCatalogue(),
  ]);
  const qcReponse = qc ? carnet.find((e) => e.code === `qc:${qc.id.toLowerCase()}`) : undefined;
  const echo = echoDuJour(candidats, aujourdhui, profil?.sujets_a_eviter);
  const echoRepondu = carnet.find((e) => e.code === `echo:${aujourdhui}`);
  const [echoChoix, ...echoLigne] = (echoRepondu?.reponse ?? "").split(" · ");

  const mois = Math.min(2, Math.floor((chemin.semaine - 1) / 4)) as 0 | 1 | 2;
  const quete = chemin.quetes[mois];
  const capacites = chemin.capacites[quete];
  // Trois jours lourds de suite : on allège (contenu doux au prochain choix, geste décalable).
  const lourd = troisJoursLourds(humeurs, aujourdhui);
  const choix = await choixDuMois(supabase, chemin, mois, profilDeChoix(profil, reponses, lourd, retoursDuCarnet(carnet)));
  // Les semaines du mois et la suivante : leur étiquette et leur titre (le contenu choisi, l'épisode, ou la capacité).
  const infoSemaine = (n: number) => {
    const mo = Math.floor((n - 1) / 4) as 0 | 1 | 2;
    const q = chemin.quetes[mo];
    const caps = chemin.capacites[q];
    const sem = semainesDuMois(mo, [libelleCapacite(caps[0]), libelleCapacite(caps[1])], chemin.mondes[mo])[(n - 1) % 4];
    const c = mo === mois ? (sem.dansLeMois === 1 ? choix.s1.contenu : sem.dansLeMois === 3 ? choix.s3.contenu : null) : null;
    return { ...sem, titre: c?.titre ?? sem.titre, contenu: c };
  };
  const citation = citationDuJour(aujourdhui);
  // Tous ses exercices, pour les suivre depuis cette page sans repasser par le contenu.
  const exercices = exercicesDuChemin({
    semaineCourante: chemin.semaine,
    progression: chemin.progression,
    choix: chemin.choix,
    pratiques: new Map(catalogue.pratiques.map((p) => [p.id, { nom: p.nom, rythme: p.rythme }])),
    entrees: carnet,
    aujourdhui,
  });
  const etapes = etapesFaitesDuMois(mois, chemin.progression);

  // La carte « Cette semaine » : ses étapes, la prochaine chose à faire, la date de la suite (V0.9).
  const n = chemin.semaine;
  const cette = infoSemaine(n);
  const pratiqueDeLaSemaine = cette.dansLeMois === 1 ? choix.s1.pratique : cette.dansLeMois === 3 ? choix.s3.pratique : null;
  const entreesDeLaSemaine = carnet.filter((e) => e.semaine === n);
  const filDeLaSemaine = cette.dansLeMois === 1 || cette.dansLeMois === 3 ? await tirerLeFil(quete, cette.dansLeMois, capacites[cette.dansLeMois === 1 ? 0 : 1]) : null;
  // Semaine 2 : le détour de la quête, en bonus sous les étapes (jamais une étape).
  const detour = cette.dansLeMois === 2 ? await detourDeLaQuete(quete, mois).catch(() => null) : null;
  const etapesSemaine = etapesDeLaSemaine({
    n,
    progression: chemin.progression,
    entrees: entreesDeLaSemaine,
    contenu: cette.contenu ? { type: cette.contenu.type, format: cette.contenu.format, temps: cette.contenu.temps, guides: cette.contenu.guides } : null,
    exercice: exercices.find((e) => e.n === n) ?? null,
    pratique: pratiqueDeLaSemaine ? { nom: pratiqueDeLaSemaine.nom, rythme: pratiqueDeLaSemaine.rythme } : null,
    ecoute: ecouteLe(n, chemin.progression, entreesDeLaSemaine, cette.dansLeMois === 2 || cette.dansLeMois === 4),
    fil: filDeLaSemaine ? { lu: chemin.progression[`fil${n}`] ?? null } : null,
    pause: guideDeLaSemaine(catalogue.pratiques, quete, n) ? { lu: chemin.progression[`pause${n}`] ?? null } : null,
  });
  const jourArrivee = n < 12 ? arriveeApres(n, chemin.progression, chemin.dateDebut) : null;
  const enToutesLettres = (jour: string) => {
    const t = dateEnLettres(jour);
    return t.charAt(0).toLowerCase() + t.slice(1);
  };
  const arrive = jourArrivee ? enToutesLettres(jourArrivee) : null;
  const equipe = estEquipe(user.email);
  // Le panneau de test : l'équipe et les testeuses (TESTEUSES_EMAILS), jamais une cliente.
  const testeuse = estTesteuse(user.email);
  const buddy = etatBuddy(chemin.progression, chemin.semaine);
  const finBuddy =
    buddy === "acceptee" &&
    chemin.progression.buddy_fin === undefined &&
    finDuCheminADeux(chemin.progression, carnet.some((e) => e.code === codeReponse(chemin.progression, 12) && e.reponse.trim()));
  // La carte de l'échange à deux (maquettes Duo-etats) : son initiale, et celle de l'autre une fois trouvée.
  const initiale = (prenomAffiche(profil?.prenom) ?? "").trim().charAt(0).toUpperCase();
  const joursInes = Math.max(1, Math.round((Date.now() - Date.parse(`${String(chemin.dateDebut).slice(0, 10)}T12:00:00Z`)) / 864e5) + 1);
  // La carte « On a trouvé » arrive en montant une seule fois : à la première visite, on note qu'elle l'a vue.
  const trouveeNouvelle = buddy === "trouvee" && !chemin.progression.buddy_trouvee_vue;
  if (trouveeNouvelle) {
    await supabase
      .from("paths")
      .update({ progression: { ...chemin.progression, buddy_trouvee_vue: Math.floor(Date.now() / 1000) } })
      .eq("id", chemin.id);
  }
  const phrase = (t: string) => `${t.charAt(0).toUpperCase()}${t.slice(1)}.`;
  const surprise = surpriseOuverte(chemin.progression) ? "ouverte" : surpriseArrivee(chemin.progression, chemin.dateDebut) ? "arrivee" : null;
  const autresMois = [0, 1, 2].filter((m) => m > mois);

  return (
    <div className={styles.page}>
      <BarreEspace courante="chemin" />

      {/* Le bandeau : la date, la citation du jour, le chemin du mois qui se dessine */}
      <section className={styles.bandeau}>
        <div className={styles.citation}>
          <span className={styles.date}>{dateEnLettres(aujourdhui)} · la citation du jour</span>
          <p className={`${styles.citationTexte} ${m.monte}`}>« {citation.texte} »</p>
          <span className={styles.autrice}>
            <strong>{citation.autrice}</strong>, {citation.source}
          </span>
        </div>
        <div className={styles.trace}>
          <TraceDuMois anime faites={etapes} label={`${etapes} étapes faites sur 8 ce mois-ci`} />
          <span className={styles.traceTexte}>
            <strong>
              {QUETE[quete].nom}, mois {mois + 1} sur 3.
            </strong>{" "}
            {etapes === 0 ? "Ton mois commence." : `${enLettres(etapes)} étape${etapes > 1 ? "s" : ""} faite${etapes > 1 ? "s" : ""} sur huit.`}
            <span className={styles.ordi}> Tu en es à la semaine {chemin.semaine - mois * 4}.</span>
          </span>
        </div>
      </section>

      {/* L'échange à deux, juste sous la citation (correction du 23 novembre) : la recherche en une ligne sans cadre, puis la carte « trouvée » */}
      {buddy === "recherche" ? (
        <div className={styles.duoLigne} role="status">
          <DeuxBoules initiale={initiale} taille="ligne" clair flotter={false} />
          <span className={styles.duoLigneTexte}>
            <strong>{rechercheLongue(chemin.progression) ? T.onChercheEncore : T.onCherche}</strong>{" "}
            <span className={styles.duoDoux}>{phrase(demandeLe(chemin.progression.buddy_recherche_le))}</span>
            {rechercheLongue(chemin.progression) ? (
              <>
                {" "}
                <span className={styles.duoDoux}>{T.rassure}</span>
              </>
            ) : null}
          </span>
        </div>
      ) : buddy === "trouvee" ? (
        <section className={`${styles.duoTrouvee} ${trouveeNouvelle ? m.monte : ""}`} aria-labelledby="duo-trouvee">
          <div className={styles.duoTrouveeHaut}>
            <DeuxBoules initiale={initiale} autre={INES.prenom.charAt(0)} taille="carte" clair flotter={false} animer={trouveeNouvelle} />
            <div className={styles.duoTrouveeTexte}>
              <h2 id="duo-trouvee" className={styles.duoTrouveeTitre}>
                {T.onATrouve}
              </h2>
              <p>
                {INES.prenom}, en chemin depuis {joursInes} jours, sur {QUETE[quete].nom}.
              </p>
            </div>
          </div>
          <form action={rencontrer}>
            <button type="submit" className="bouton">
              {T.decouvrir}
            </button>
          </form>
        </section>
      ) : null}

      {/* La surprise du dixième jour : une carte à grain, puis un petit lien une fois ouverte */}
      {surprise === "arrivee" ? (
        <section className={`${styles.surprise} ${m.monte}`} style={{ animationDelay: "0.3s" }} aria-labelledby="surprise">
          <h2 id="surprise" className={styles.surpriseTitre}>
            Une surprise pour toi.
          </h2>
          <Link href="/surprise" className="bouton bouton--blanc">
            Ouvrir
          </Link>
        </section>
      ) : surprise === "ouverte" ? (
        <p className={styles.maSurprise}>
          <Link href="/surprise">Ma surprise</Link>
        </p>
      ) : null}

      {/* La buddy : la proposition (semaine 3, ou depuis le panneau de test), puis un petit lien */}
      {buddy === "proposee" ? (
        <section className={`${styles.buddy} ${m.monte}`} style={{ animationDelay: "0.35s" }} aria-labelledby="buddy">
          <h2 id="buddy" className={styles.buddyTitre}>
            Envie de faire un bout de chemin à deux ?
          </h2>
          <p className={styles.buddyTexte}>Une autre femme en chemin, une question par semaine, la même pour vous deux.</p>
          <div className={styles.buddyActions}>
            <Link href="/a-deux" className="bouton">
              Oui, dites-m&apos;en plus
            </Link>
            <form action={repondreProposition.bind(null, false)}>
              <button type="submit" className={styles.buddyNon}>
                Pas maintenant
              </button>
            </form>
          </div>
        </section>
      ) : buddy === "acceptee" ? (
        <p className={styles.maSurprise}>
          <Link href="/a-deux">{T.titre}</Link>
        </p>
      ) : null}

      {/* La fin du chemin à deux */}
      {finBuddy ? (
        <section className={`${styles.surprise} ${m.monte}`} style={{ animationDelay: "0.4s" }} aria-labelledby="buddy-fin">
          <h2 id="buddy-fin" className={styles.surpriseTitre}>
            Ton chemin se termine. Envie de garder le lien avec Inès ?
          </h2>
          <Link href="/a-deux" className="bouton bouton--blanc">
            Répondre
          </Link>
        </section>
      ) : null}

      {/* Le cercle de parole, « comme si », au début du mois 2 */}
      {chemin.semaine >= 5 && chemin.semaine <= 8 ? (
        <section className={`${styles.cercle} ${m.monte}`} style={{ animationDelay: "0.45s" }} aria-labelledby="cercle">
          {MODE_TEST ? <span className={styles.cercleTest}>Phase de test</span> : null}
          <h2 id="cercle" className={styles.buddyTitre}>
            Ton premier cercle.
          </h2>
          <p className={styles.buddyTexte}>
            Six femmes en chemin, 1 h 15, à Kaskad République ou en visio.{buddy === "acceptee" ? ` ${T.auCercle}` : ""}
          </p>
          {chemin.progression.cercle ? (
            <CestNote anime={false} suite="On te tient au courant." />
          ) : (
            <form action={interesseeParLeCercle}>
              <button type="submit" className="bouton">
                Je veux en être
              </button>
            </form>
          )}
        </section>
      ) : null}

      {/* Mes exercices en cours, juste sous le bandeau */}
      <MesExercices exercices={exercices} />

      {/* Le fil d'Ariane de la semaine (brief V0.13, point 2) : à la place de la carte rouge et des cartes de semaines */}
      <FilDuChemin
        bonus={detour ? { titre: detour.titre, href: `/semaine/${n}#detour` } : null}
        mois={mois + 1}
        queteNom={QUETE[quete].nom}
        dansLeMois={cette.dansLeMois}
        titre={cette.titre}
        etapes={etapesSemaine}
        segments={segmentsDuMois({
          n,
          faites: (k) => semaineFaite(k, chemin.progression),
          avancement: etapesSemaine.length ? etapesSemaine.filter((e) => e.etat === "faite").length / etapesSemaine.length : 0,
          arriveCourt: arrive ? dateCourte(arrive) : null,
        })}
        suite={
          arrive && n < 12
            ? { avant: cette.dansLeMois === 4 ? `Le mois ${mois + 2} commence` : `La semaine ${cette.dansLeMois + 1} s'ouvre`, date: arrive }
            : null
        }
        allege={
          lourd && (cette.dansLeMois === 1 || cette.dansLeMois === 3)
            ? `Ces derniers jours ont l'air lourds. Tu peux décaler ${cette.dansLeMois === 3 ? "le geste" : "l'exercice"} de cette semaine : il t'attendra.`
            : null
        }
      />

      {/* Aujourd'hui, deux minutes pour toi */}
      <section className={styles.aujourdhui}>
        <div className={styles.aujourdhuiHaut}>
          <h2 className={styles.titreSection}>Aujourd&apos;hui, deux minutes pour toi.</h2>
          <p className={styles.aujourdhuiTexte}>Rien d&apos;obligatoire. Ce que tu notes ici nourrit ton journal et ton chemin.</p>
        </div>
        <div className={styles.grilleJour}>
          <div className={`${styles.colonne} ${m.monte}`} style={{ animationDelay: "0.75s" }}>
            <Humeur initiale={humeurDuJour?.humeur} noteInitiale={humeurDuJour?.note} mesMots={mesMots} />
            {echo ? (
              <Echo
                semaine={chemin.semaine}
                jour={aujourdhui}
                dateEcrite={dateEnLettres(echo.jour).replace(/^\S+ /, "")}
                mots={echo.reponse}
                dejaChoisi={echoRepondu ? echoChoix : undefined}
                dejaLigne={echoRepondu ? echoLigne.join(" · ") : undefined}
              />
            ) : null}
          </div>
          <div className={`${styles.colonne} ${m.monte}`} style={{ animationDelay: "0.84s" }}>
            {qc ? (
              <QuestionCherie
                semaine={chemin.semaine}
                id={qc.id}
                question={qc.question}
                lien={qc.lien}
                reponseInitiale={qcReponse?.reponse}
                abonnee={Boolean(profil?.newsletter)}
              />
            ) : null}
            {article ? <Article article={article} /> : null}
          </div>
        </div>
        {autresMois.length ? (
          <div className={styles.ensuite}>
            <span>
              <strong>Ensuite : {autresMois.map((m) => QUETE[chemin.quetes[m]].nom).join(", puis ")}.</strong> Et des haltes pour regarder{" "}
              le paysage : {autresMois.map((m) => MONDE[chemin.mondes[m]].nom).join(", puis ")}.
            </span>
            <Link href="/carte">Revoir ma carte</Link>
          </div>
        ) : null}
      </section>

      {/* « Pas maintenant » choisi : une ligne tout en bas, toujours là (maquette Duo-etats) */}
      {plusTard(chemin.progression, buddy) ? (
        <div className={styles.duoPlusTard}>
          <span>
            <strong>{T.titre}</strong>
            {T.quandTuVeux}
          </span>
          <Link href="/a-deux">{T.voir}</Link>
        </div>
      ) : null}

      {/* Le panneau de test : l'équipe et les testeuses, invisible pour toute autre personne */}
      {testeuse ? (
        <details className={styles.modeTest}>
          <summary>Mode test</summary>
          <div className={styles.modeTestLiens}>
            {n < 12 ? (
              <form action={ouvrirLaSuite}>
                <button type="submit">Passer à la semaine suivante</button>
              </form>
            ) : null}
            <form action={declencherSurprise}>
              <button type="submit">Déclencher la surprise</button>
            </form>
            <form action={proposerBuddyTest}>
              <button type="submit">{T.test.recommencer}</button>
            </form>
            <form action={allerALaFinTest}>
              <button type="submit">{T.test.fin}</button>
            </form>
            {buddy === "recherche" ? (
              <form action={trouverMaBuddyTest}>
                <button type="submit">{T.test.trouver}</button>
              </form>
            ) : null}
            {buddy === "recherche" && !chemin.progression.buddy_lente ? (
              <form action={rechercheLenteTest}>
                <button type="submit">{T.test.lente}</button>
              </form>
            ) : null}
            <form action={revenirAuStadeReel}>
              <button type="submit">Revenir au stade réel</button>
            </form>
            <form action={revenirAuDebut}>
              <button type="submit">Revenir à la première semaine</button>
            </form>
            {equipe ? <Link href="/equipe">Voir l&apos;engagement</Link> : null}
          </div>
        </details>
      ) : null}

      <footer className={styles.pied}>
        <form action="/auth/deconnexion" method="post">
          <button type="submit" className={styles.discret}>
            Me déconnecter
          </button>
        </form>
      </footer>
    </div>
  );
}
