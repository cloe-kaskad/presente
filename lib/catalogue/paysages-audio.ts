/**
 * Les épisodes de paysage qui ont un vrai audio (version courte du test, 29 novembre : cinq minutes, voix de synthèse).
 * Les fichiers sont dans public/audio/paysages/. Tant qu'un épisode n'a pas le sien, le lecteur joue l'enregistrement provisoire.
 * Quand la page « Déposer un audio » existera (brief V0.15), cette table laissera la place à la table Supabase `audios`.
 */
import type { MondeId } from "@/lib/questionnaire/contenu";

export type AudioPaysage = { fichier: string; voix: "synthese" | "cloe" };

const AUDIOS: Partial<Record<MondeId, [AudioPaysage | null, AudioPaysage | null]>> = {
  histoire: [
    { fichier: "/audio/paysages/histoire-1.mp3", voix: "synthese" },
    { fichier: "/audio/paysages/histoire-2.mp3", voix: "synthese" },
  ],
  philosophie_pratique: [{ fichier: "/audio/paysages/philosophie-1.mp3", voix: "synthese" }, null],
  attention_reseaux: [{ fichier: "/audio/paysages/attention-1.mp3", voix: "synthese" }, null],
};

export function audioDuPaysage(monde: MondeId, numero: 1 | 2): AudioPaysage | null {
  return AUDIOS[monde]?.[numero - 1] ?? null;
}
