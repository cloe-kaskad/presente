-- V0.13, point 3 : les transcriptions des podcasts, pour écrire leurs questions.
-- Ces podcasts ne sont pas les nôtres : le texte n'est jamais affiché, jamais envoyé au navigateur.
-- Aucune règle d'accès : seul le serveur (clé administrateur, programme de transcription) peut lire et écrire.
create table if not exists public.transcriptions (
  contenu_id text primary key check (contenu_id ~ '^rec[A-Za-z0-9]{14}$'),
  source text not null check (source in ('page', 'openai')),
  texte text not null,
  duree_secondes integer,
  created_at timestamptz not null default now()
);

alter table public.transcriptions enable row level security;
revoke all on public.transcriptions from anon, authenticated;
