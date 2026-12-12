/**
 * La préparation automatique des contenus (brief V0.13, point 3) : les morceaux purs, testés.
 * Le programme qui les utilise est scripts/preparer-contenus.ts (lancé par GitHub, jamais par le site).
 * Pas d'import « @/… » ici : ce fichier est aussi lu directement par Node.
 */

/** Le texte visible d'une page HTML, une ligne par bloc. */
export function texteDeLaPage(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<(br|\/p|\/div|\/li|\/h\d|\/section|\/article)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#0?39;|&apos;|&rsquo;/g, "'")
    .replace(/&quot;|&laquo;|&raquo;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

/**
 * La transcription affichée sur une page (Ausha : des blocs « Speaker #0 », « Speaker #1 »), sans doublons.
 * Rend null s'il n'y en a pas, ou si elle est trop courte pour servir (moins de 300 mots).
 */
export function transcriptionDeLaPage(html: string): string | null {
  const lignes = texteDeLaPage(html).split("\n");
  const ETIQUETTE = /^(Speaker|Intervenant|Locuteur)\s*#?\s*\d+\s*:?\s*/i;
  const blocs: string[] = [];
  let courant: string[] | null = null;
  for (const l of lignes) {
    if (ETIQUETTE.test(l)) {
      if (courant?.length) blocs.push(courant.join(" "));
      courant = [];
      const reste = l.replace(ETIQUETTE, "").replace(/^\d{1,2}:\d{2}(:\d{2})?\s*/, "").trim();
      if (reste) courant.push(reste);
    } else if (courant) {
      // L'horodatage seul (« 00:12 ») n'est pas du texte.
      // Une phrase de parole, pas un bout de menu ou de pied de page (« © Ausha », « Partager »).
      if (!/^\d{1,2}:\d{2}(:\d{2})?$/.test(l) && (l.length > 40 || /[.?!…»"]$/.test(l))) courant.push(l);
    }
  }
  if (courant?.length) blocs.push(courant.join(" "));
  // Les doublons : la même prise de parole présente deux fois (page affichée en double, version courte et longue).
  const vus = new Set<string>();
  const uniques = blocs.filter((b) => {
    const cle = normaliser(b);
    if (!cle || vus.has(cle)) return false;
    vus.add(cle);
    return true;
  });
  const texte = uniques.join("\n");
  return mots(texte).length >= 300 ? texte : null;
}

/** Les liens audio possibles d'une page, du plus sûr au moins sûr. */
export function audiosDeLaPage(html: string): string[] {
  const liens: string[] = [];
  const ajouter = (u: string | undefined) => {
    if (!u) return;
    const propre = u.replace(/&amp;/g, "&").replace(/\\u002F/g, "/").replace(/\\\//g, "/");
    // Les extraits de Spotify (p.scdn.co) ne durent que 30 secondes : ce n'est pas l'épisode.
    if (/^https?:\/\//.test(propre) && !/\/\/p\.scdn\.co\//.test(propre) && !liens.includes(propre)) liens.push(propre);
  };
  for (const m of html.matchAll(/<meta[^>]+property=["']og:audio(?::secure_url|:url)?["'][^>]+content=["']([^"']+)["']/gi)) ajouter(m[1]);
  for (const m of html.matchAll(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:audio(?::secure_url|:url)?["']/gi)) ajouter(m[1]);
  for (const m of html.matchAll(/<(?:audio|source)[^>]+src=["']([^"']+)["']/gi)) ajouter(m[1]);
  for (const m of html.matchAll(/["'](https?:(?:\\?\/){2}[^"'\s]+?\.(?:mp3|m4a|aac|ogg|wav)(?:\?[^"'\s]*)?)["']/gi)) ajouter(m[1]);
  return liens;
}

/** Le flux RSS annoncé par la page, s'il y en a un. */
export function fluxDeLaPage(html: string): string | null {
  const m =
    html.match(/<link[^>]+type=["']application\/rss\+xml["'][^>]+href=["']([^"']+)["']/i) ??
    html.match(/<link[^>]+href=["']([^"']+)["'][^>]+type=["']application\/rss\+xml["']/i);
  return m ? m[1].replace(/&amp;/g, "&") : null;
}

/** Dans un flux RSS : le fichier audio de l'épisode dont le titre ressemble le plus au titre cherché. */
export function audioDuFlux(rss: string, titre: string): string | null {
  const cherche = new Set(mots(titre).filter((m) => m.length > 2));
  if (!cherche.size) return null;
  let meilleur: { url: string; score: number } | null = null;
  for (const item of rss.split(/<item[\s>]/i).slice(1)) {
    const t = (item.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i)?.[1] ?? "").trim();
    const url = item.match(/<enclosure[^>]+url=["']([^"']+)["']/i)?.[1];
    if (!url) continue;
    const communs = mots(t).filter((m) => cherche.has(m)).length;
    const score = communs / cherche.size;
    if (!meilleur || score > meilleur.score) meilleur = { url: url.replace(/&amp;/g, "&"), score };
  }
  return meilleur && meilleur.score >= 0.6 ? meilleur.url : null;
}

export type Ecrit = { guides: string; ce_qu_on_y_entend: string; question_avant: string; questions_apres: [string, string] };

const INTERDITS = [/empowerment/i, /bienveillan/i, /transformation/i, /\boser\b/i, /s'autoriser/i, /zone de confort/i];

/** Lit la réponse de Claude : du JSON, éventuellement entouré de ```. */
export function lireReponse(texte: string): { ok: true; ecrit: Ecrit } | { ok: false; raison: string } {
  const brut = texte.replace(/^[\s\S]*?(\{)/, "$1").replace(/\}[^}]*$/, "}");
  let j: Record<string, unknown>;
  try {
    j = JSON.parse(brut);
  } catch {
    return { ok: false, raison: "réponse illisible (pas du JSON)" };
  }
  if (typeof j.erreur === "string") return { ok: false, raison: `transcription insuffisante : ${j.erreur}` };
  const apres = Array.isArray(j.questions_apres) ? j.questions_apres.filter((q): q is string => typeof q === "string" && Boolean(q.trim())) : [];
  if (typeof j.ce_qu_on_y_entend !== "string" || typeof j.question_avant !== "string" || apres.length !== 2) {
    return { ok: false, raison: "champs manquants" };
  }
  return {
    ok: true,
    ecrit: {
      guides: typeof j.guides === "string" ? j.guides.trim() : "",
      ce_qu_on_y_entend: j.ce_qu_on_y_entend.trim(),
      question_avant: j.question_avant.trim(),
      questions_apres: [apres[0].trim(), apres[1].trim()],
    },
  };
}

/** Les règles du prompt prompts/questions-contenu.md, vérifiées avant d'écrire dans Airtable. */
export function verifierEcrit(e: Ecrit, transcription: string): { ok: true } | { ok: false; raison: string } {
  const tout = [e.guides, e.ce_qu_on_y_entend, e.question_avant, ...e.questions_apres].join("\n");
  if (/[—–]/.test(tout)) return { ok: false, raison: "tiret cadratin" };
  const interdit = INTERDITS.find((re) => re.test(tout));
  if (interdit) return { ok: false, raison: `mot interdit (${interdit.source})` };
  if (e.guides.length > 80) return { ok: false, raison: "guides trop long" };
  if (!e.ce_qu_on_y_entend || mots(e.ce_qu_on_y_entend).length > 65) return { ok: false, raison: "« Ce qu'on y entend » trop long" };
  if (!e.question_avant || mots(e.question_avant).length > 30) return { ok: false, raison: "question d'avant trop longue" };
  if (e.questions_apres.some((q) => mots(q).length > 38)) return { ok: false, raison: "question d'après trop longue" };
  const copie = suiteRecopiee(tout, transcription, 9);
  if (copie) return { ok: false, raison: `plus de huit mots recopiés de la transcription (« ${copie} »)` };
  return { ok: true };
}

/** Une suite de `n` mots présente telle quelle dans la source, ou null. */
export function suiteRecopiee(texte: string, source: string, n: number): string | null {
  const s = mots(source);
  const vues = new Set<string>();
  for (let i = 0; i + n <= s.length; i++) vues.add(s.slice(i, i + n).join(" "));
  for (const ligne of texte.split("\n")) {
    const t = mots(ligne);
    for (let i = 0; i + n <= t.length; i++) {
      const suite = t.slice(i, i + n).join(" ");
      if (vues.has(suite)) return suite;
    }
  }
  return null;
}

/** Le coût estimé d'une transcription, en dollars. */
export const coutEstime = (secondes: number, prixMinute: number) => Math.round((secondes / 60) * prixMinute * 1000) / 1000;

function normaliser(t: string): string {
  return mots(t).join(" ");
}
export function mots(t: string): string[] {
  return t
    .normalize("NFC")
    .toLowerCase()
    .replace(/[’']/g, " ")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}
