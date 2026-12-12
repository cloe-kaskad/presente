/**
 * Préparer les contenus (brief V0.13, point 3, et V0.14 pour les guides).
 *
 * Pour chaque podcast ou vidéo d'Airtable (hors médiathèque) dont « P! Questions après » est vide :
 *   1. le texte de l'épisode, trouvé sur sa page, ou transcrit par OpenAI ;
 *   2. rangé dans Supabase (table transcriptions), jamais ailleurs ;
 *   3. Claude écrit les guides, « Ce qu'on y entend », la question d'avant, les deux questions d'après ;
 *   4. écrits dans Airtable, avec la case « P! Questions : à relire ».
 *
 * Lancé par GitHub (.github/workflows/preparer-contenus.yml), jamais par le site.
 * Clés attendues (Secrets du dépôt) : OPENAI_API_KEY, ANTHROPIC_API_KEY, AIRTABLE_TOKEN_ECRITURE,
 * SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Aucune n'est jamais affichée.
 *
 * Essai sans rien écrire : ESSAI=1 (rien dans Airtable ni Supabase, et rien de payant n'est appelé).
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { audioDuFlux, audiosDeLaPage, coutEstime, fluxDeLaPage, lireReponse, transcriptionDeLaPage, verifierEcrit, type Ecrit } from "../lib/contenus/preparer.ts";

const BASE = process.env.AIRTABLE_BASE_ID || "appXzGMlNyLLQeRwY";
const TABLE = "tblVAGua7hcNY49W1"; // contenus hors médiathèque. On n'écrit JAMAIS dans la médiathèque.
const F = {
  titre: "fldPUnZJPYcmqfLZF",
  emission: "fldXJYkOH95ENR29w",
  type: "flduPkZGNHcK2vT8C",
  lien: "fldYKUI4c7200U6AR",
  langue: "flddtmhZV2BMDTFSP",
  validation: "fldnimdC2eZ3ixICg",
  transcriptionDispo: "fldAx8kaUXbgzFTVy",
  ceQuOnYEntend: "fldLLq2FIdntJpZMB",
  questionAvant: "fld0ojHPfDdSKQpQX",
  questionsApres: "flddxGcbsV5eKrRHi",
  guides: "fld1sMI31O8NlgF5y",
  lienAudio: "fldhiS5iLs88Uu8sZ",
  aRelire: "fldFYvz9DpxmpUVOx",
};
/** Les seuls champs que ce programme écrit. */
const ECRITS = new Set([F.ceQuOnYEntend, F.questionAvant, F.questionsApres, F.guides, F.transcriptionDispo, F.aRelire]);

const MAX_CONTENUS = Number(process.env.MAX_CONTENUS || 10);
const PLAFOND = Number(process.env.PLAFOND_DOLLARS || 3);
const PRIX_MINUTE = Number(process.env.PRIX_MINUTE || 0.006);
const ESSAI = process.env.ESSAI === "1";
const MODELES_TRANSCRIPTION = (process.env.TRANSCRIPTION_MODELE || "gpt-transcribe,gpt-4o-transcribe,whisper-1").split(",").map((m) => m.trim());
const MODELE_CLAUDE = process.env.CLAUDE_MODEL || "claude-sonnet-5-5";
const MORCEAU_SECONDES = 600; // dix minutes : à 32 kb/s, environ 2,4 Mo par morceau.
const NAVIGATEUR = "Mozilla/5.0 (compatible; PresentePreparation/1.0)";

type Fiche = { id: string; fields: Record<string, unknown> };
type Ligne = { titre: string; resultat: string };
const compteRendu: Ligne[] = [];
let depense = 0;

function cle(nom: string): string {
  const v = process.env[nom];
  if (!v) throw new Error(`La clé ${nom} manque dans les Secrets du dépôt GitHub.`);
  return v;
}
const choix = (v: unknown) => (typeof v === "string" ? v : v && typeof v === "object" && "name" in v ? String((v as { name: string }).name) : "");
const texte = (v: unknown) => (typeof v === "string" ? v.trim() : "");

async function airtable(chemin: string, init?: RequestInit) {
  const r = await fetch(`https://api.airtable.com/v0/${BASE}/${chemin}`, {
    ...init,
    headers: { Authorization: `Bearer ${cle("AIRTABLE_TOKEN_ECRITURE")}`, "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!r.ok) throw new Error(`Airtable a répondu ${r.status} : ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

async function aPreparer(): Promise<Fiche[]> {
  const fiches: Fiche[] = [];
  let offset = "";
  do {
    const j = (await airtable(`${TABLE}?returnFieldsByFieldId=true&pageSize=100${offset ? `&offset=${offset}` : ""}`)) as { records: Fiche[]; offset?: string };
    fiches.push(...j.records);
    offset = j.offset ?? "";
  } while (offset);
  return fiches.filter((f) => {
    const type = choix(f.fields[F.type]);
    return (type === "Podcast" || type === "Vidéo") && !texte(f.fields[F.questionsApres]) && choix(f.fields[F.validation]) !== "Retiré" && Boolean(texte(f.fields[F.lien]) || texte(f.fields[F.lienAudio]));
  });
}

async function page(url: string): Promise<string | null> {
  try {
    const r = await fetch(url, { headers: { "User-Agent": NAVIGATEUR, Accept: "text/html,application/xhtml+xml,application/rss+xml,*/*" }, redirect: "follow", signal: AbortSignal.timeout(30_000) });
    return r.ok ? await r.text() : null;
  } catch {
    return null;
  }
}

/** Le lien du fichier audio : « P! Lien audio » d'abord, puis la page, puis le flux RSS de l'émission. */
async function trouverAudio(f: Fiche, html: string | null): Promise<string | null> {
  const direct = texte(f.fields[F.lienAudio]);
  if (direct) return direct;
  // Une vidéo YouTube : l'audio est récupéré avec yt-dlp (voir transcrire).
  const lien = texte(f.fields[F.lien]);
  if (estYouTube(lien)) return lien;
  if (!html) return null;
  const surLaPage = audiosDeLaPage(html);
  if (surLaPage.length) return surLaPage[0];
  const flux = fluxDeLaPage(html);
  if (!flux) return null;
  const rss = await page(new URL(flux, texte(f.fields[F.lien])).toString());
  return rss ? audioDuFlux(rss, texte(f.fields[F.titre])) : null;
}

const estYouTube = (u: string) => /^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(u);

let modeleChoisi: string | null = null;
/** Le premier modèle de transcription qu'OpenAI propose aujourd'hui, dans l'ordre de préférence. */
async function modeleTranscription(): Promise<string> {
  if (modeleChoisi) return modeleChoisi;
  const r = await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${cle("OPENAI_API_KEY")}` } });
  if (!r.ok) throw new Error(`OpenAI a répondu ${r.status} : vérifie la clé et le crédit.`);
  const dispo = new Set(((await r.json()) as { data: { id: string }[] }).data.map((m) => m.id));
  modeleChoisi = MODELES_TRANSCRIPTION.find((m) => dispo.has(m)) ?? MODELES_TRANSCRIPTION[MODELES_TRANSCRIPTION.length - 1];
  return modeleChoisi;
}

/** Télécharge, réduit (mono, 32 kb/s), coupe en morceaux de dix minutes, transcrit. */
async function transcrire(audio: string, langue: string): Promise<{ texte: string; secondes: number } | { erreur: string }> {
  const dossier = mkdtempSync(join(tmpdir(), "presente-"));
  try {
    const source = join(dossier, "source");
    if (estYouTube(audio)) {
      try {
        execFileSync("yt-dlp", ["-q", "--no-playlist", "-f", "bestaudio", "-o", source, audio], { timeout: 600_000 });
      } catch {
        return { erreur: "YouTube a refusé le téléchargement (mets un lien audio dans « P! Lien audio » si l'épisode existe en podcast)" };
      }
    } else {
      const r = await fetch(audio, { headers: { "User-Agent": NAVIGATEUR }, redirect: "follow", signal: AbortSignal.timeout(300_000) });
      if (!r.ok) return { erreur: `audio introuvable (${r.status})` };
      writeFileSync(source, Buffer.from(await r.arrayBuffer()));
    }
    const secondes = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", source]).toString().trim()) || 0;
    if (secondes < 60) return { erreur: "audio trop court ou illisible" };
    const cout = coutEstime(secondes, PRIX_MINUTE);
    if (depense + cout > PLAFOND) return { erreur: `plafond de ${PLAFOND} $ atteint (cet épisode coûterait environ ${cout} $)` };
    execFileSync("ffmpeg", ["-v", "error", "-i", source, "-vn", "-ac", "1", "-ar", "16000", "-b:a", "32k", "-f", "segment", "-segment_time", String(MORCEAU_SECONDES), join(dossier, "m%03d.mp3")]);
    const morceaux = readdirSync(dossier).filter((n) => /^m\d{3}\.mp3$/.test(n)).sort();
    const modele = await modeleTranscription();
    const textes: string[] = [];
    for (const m of morceaux) {
      const chemin = join(dossier, m);
      if (statSync(chemin).size > 24 * 1024 * 1024) return { erreur: "morceau audio trop gros" };
      const form = new FormData();
      form.set("file", new Blob([readFileSync(chemin)], { type: "audio/mpeg" }), m);
      form.set("model", modele);
      form.set("language", langue);
      form.set("response_format", "json");
      const t = await fetch("https://api.openai.com/v1/audio/transcriptions", { method: "POST", headers: { Authorization: `Bearer ${cle("OPENAI_API_KEY")}` }, body: form });
      if (!t.ok) return { erreur: `OpenAI a refusé la transcription (${t.status} : ${(await t.text()).slice(0, 160)})` };
      textes.push(((await t.json()) as { text: string }).text);
    }
    depense += cout;
    return { texte: textes.join("\n"), secondes };
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
}

async function ranger(id: string, source: "page" | "openai", t: string, secondes: number | null) {
  const brute = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  // Seulement le début de l'adresse (https://xxxx.supabase.co), même si « /rest/v1/ » a été collé après.
  const url = brute ? new URL(brute.startsWith("http") ? brute : `https://${brute}`).origin : "";
  if (!url) throw new Error("La clé SUPABASE_URL manque dans les Secrets du dépôt GitHub.");
  const r = await fetch(`${url}/rest/v1/transcriptions?on_conflict=contenu_id`, {
    method: "POST",
    headers: {
      apikey: cle("SUPABASE_SERVICE_ROLE_KEY"),
      // L'ancienne clé service_role (eyJ…) va aussi dans Authorization ; la nouvelle clé secrète (sb_secret_…) suffit dans apikey.
      ...(cle("SUPABASE_SERVICE_ROLE_KEY").startsWith("eyJ") ? { Authorization: `Bearer ${cle("SUPABASE_SERVICE_ROLE_KEY")}` } : {}),
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    // La durée est un nombre entier dans la table (sinon Supabase refuse la ligne : erreur 22P02).
    body: JSON.stringify({ contenu_id: id, source, texte: t.replaceAll("\u0000", ""), duree_secondes: secondes === null ? null : Math.round(secondes) }),
  });
  if (!r.ok) throw new Error(`Supabase a répondu ${r.status} : la table transcriptions existe-t-elle ? ${(await r.text()).slice(0, 160)}`);
}

/** Le texte déjà rangé pour ce contenu, pour ne jamais payer deux fois la même transcription. */
async function dejaRange(id: string): Promise<{ texte: string; source: "page" | "openai"; secondes: number | null } | null> {
  try {
    const brute = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
    const url = new URL(brute.startsWith("http") ? brute : `https://${brute}`).origin;
    const k = cle("SUPABASE_SERVICE_ROLE_KEY");
    const r = await fetch(`${url}/rest/v1/transcriptions?contenu_id=eq.${id}&select=texte,source,duree_secondes`, { headers: { apikey: k, ...(k.startsWith("eyJ") ? { Authorization: `Bearer ${k}` } : {}) } });
    if (!r.ok) return null;
    const l = ((await r.json()) as { texte: string; source: "page" | "openai"; duree_secondes: number | null }[])[0];
    return l?.texte ? { texte: l.texte, source: l.source, secondes: l.duree_secondes } : null;
  } catch {
    return null;
  }
}

const PROMPT = readFileSync(new URL("../prompts/questions-contenu.md", import.meta.url), "utf8");

async function ecrire(f: Fiche, transcription: string, langue: string): Promise<{ ecrit: Ecrit } | { erreur: string }> {
  let derniere = "";
  for (let essai = 1; essai <= 2; essai++) {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": cle("ANTHROPIC_API_KEY"), "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: MODELE_CLAUDE,
        max_tokens: 1500,
        system: PROMPT,
        messages: [
          {
            role: "user",
            content: JSON.stringify({
              titre: texte(f.fields[F.titre]),
              emission: texte(f.fields[F.emission]),
              langue_annoncee: langue === "en" ? "anglais" : "français",
              ...(derniere ? { a_corriger: `Ta réponse précédente a été refusée : ${derniere}. Corrige ce point.` } : {}),
              transcription,
            }),
          },
        ],
      }),
    });
    if (!r.ok) return { erreur: `Claude a répondu ${r.status} : ${(await r.text()).slice(0, 160)}` };
    const j = (await r.json()) as { content: { type: string; text?: string }[]; stop_reason?: string };
    const recu = j.content.map((c) => c.text ?? "").join("");
    const lu = lireReponse(recu);
    if (!lu.ok) {
      if (lu.raison.startsWith("transcription insuffisante")) return { erreur: lu.raison };
      // Pour comprendre un refus sans rien montrer du contenu : la forme de la réponse seulement.
      derniere = `${lu.raison} (arrêt : ${j.stop_reason ?? "?"}, blocs : ${j.content.map((c) => c.type).join("+") || "aucun"}, ${recu.length} caractères, commence par « ${recu.trim().slice(0, 1)} »)`;
      continue;
    }
    const v = verifierEcrit(lu.ecrit, transcription);
    if (v.ok) return { ecrit: lu.ecrit };
    derniere = v.raison;
  }
  return { erreur: `texte refusé deux fois (${derniere})` };
}

async function preparer(f: Fiche) {
  const titre = texte(f.fields[F.titre]) || f.id;
  const langue = choix(f.fields[F.langue]) === "Anglais" ? "en" : "fr";
  const lien = texte(f.fields[F.lien]);
  const html = lien ? await page(lien) : null;

  const range = ESSAI ? null : await dejaRange(f.id);
  let transcription = range ? range.texte : html ? transcriptionDeLaPage(html) : null;
  let source: "page" | "openai" = range ? range.source : "page";
  let secondes: number | null = range ? range.secondes : null;
  let resultat = range ? "texte déjà rangé dans Supabase" : "texte trouvé sur la page";
  if (!transcription) {
    const audio = await trouverAudio(f, html);
    if (!audio) return compteRendu.push({ titre, resultat: "échec : audio introuvable (remplis « P! Lien audio » dans Airtable)" });
    if (ESSAI) {
      // Pour comprendre pourquoi le texte n'a pas été trouvé sur la page : y a-t-il des « Speaker » dans ce qu'on reçoit ?
      const indices = html ? (html.match(/Speaker\s*#?\s*\d/gi) ?? []).length : 0;
      return compteRendu.push({ titre, resultat: `essai : audio trouvé (${new URL(audio).host}), pas transcrit${html ? ` ; page lue, ${indices} mention(s) « Speaker »` : " ; page illisible"}` });
    }
    const t = await transcrire(audio, langue);
    if ("erreur" in t) return compteRendu.push({ titre, resultat: `échec : ${t.erreur}` });
    transcription = t.texte;
    source = "openai";
    secondes = t.secondes;
    resultat = `transcrit (${Math.round(t.secondes / 60)} min, environ ${coutEstime(t.secondes, PRIX_MINUTE)} $)`;
  }
  if (ESSAI) return compteRendu.push({ titre, resultat: `essai : ${resultat}, ${transcription.split(/\s+/).length} mots, rien écrit` });

  // Une transcription payée n'est jamais perdue : si Supabase refuse, on écrit quand même les questions.
  let rangee = "";
  try {
    await ranger(f.id, source, transcription, secondes);
  } catch (err) {
    rangee = ` (texte non rangé dans Supabase : ${err instanceof Error ? err.message.slice(0, 120) : "erreur"})`;
  }
  const e = await ecrire(f, transcription, langue);
  if ("erreur" in e) return compteRendu.push({ titre, resultat: `${resultat}, mais échec de l'écriture : ${e.erreur}${rangee}` });

  const champs: Record<string, unknown> = {
    [F.ceQuOnYEntend]: e.ecrit.ce_qu_on_y_entend,
    [F.questionAvant]: e.ecrit.question_avant,
    [F.questionsApres]: e.ecrit.questions_apres.join("\n"),
    [F.transcriptionDispo]: source === "page" ? "Oui" : "Non",
    [F.aRelire]: true,
  };
  // Les guides : seulement si le champ est vide (on ne remplace jamais ce que Cloé a écrit).
  if (e.ecrit.guides && !texte(f.fields[F.guides])) champs[F.guides] = e.ecrit.guides;
  for (const k of Object.keys(champs)) if (!ECRITS.has(k)) throw new Error("champ non autorisé");
  await airtable(TABLE, { method: "PATCH", body: JSON.stringify({ records: [{ id: f.id, fields: champs }], typecast: false }) });
  compteRendu.push({ titre, resultat: `${resultat}, questions écrites${champs[F.guides] ? `, guides : ${e.ecrit.guides}` : ""}${rangee}` });
}

async function main() {
  // Tant que les clés ne sont pas toutes rangées dans GitHub, la tâche de la nuit s'arrête sans erreur.
  const manquantes = ["AIRTABLE_TOKEN_ECRITURE", ...(ESSAI ? [] : ["OPENAI_API_KEY", "ANTHROPIC_API_KEY", "SUPABASE_SERVICE_ROLE_KEY"])].filter((k) => !process.env[k]);
  if (!ESSAI && !process.env.SUPABASE_URL && !process.env.NEXT_PUBLIC_SUPABASE_URL) manquantes.push("SUPABASE_URL");
  if (manquantes.length) {
    const m = `Rien à faire pour l'instant : il manque ${manquantes.join(", ")} dans les Secrets du dépôt GitHub.`;
    console.log(m);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, m + "\n");
    return;
  }
  const toutes = await aPreparer();
  const lot = toutes.slice(0, MAX_CONTENUS);
  console.log(`${toutes.length} contenu(s) sans questions ; ${lot.length} traité(s) cette fois (plafond : ${PLAFOND} $).${ESSAI ? " ESSAI : rien n'est écrit." : ""}`);
  for (const f of lot) {
    try {
      await preparer(f);
    } catch (e) {
      compteRendu.push({ titre: texte(f.fields[F.titre]) || f.id, resultat: `échec : ${e instanceof Error ? e.message : "erreur inconnue"}` });
    }
  }
  const lignes = [
    `## Préparer les contenus${ESSAI ? " (essai)" : ""}`,
    "",
    `${lot.length} contenu(s) traité(s) sur ${toutes.length} en attente. Dépense estimée : ${Math.round(depense * 100) / 100} $ (plafond ${PLAFOND} $).${modeleChoisi ? ` Modèle de transcription : ${modeleChoisi}.` : ""}`,
    "",
    ...compteRendu.map((l) => `- **${l.titre}** : ${l.resultat}`),
  ];
  console.log(lignes.join("\n"));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lignes.join("\n") + "\n");
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
