# Demandes d'écoute

Modifier `ecoute.json` et l'envoyer sur `main` lance le programme « Écouter les guides » (transcription des épisodes de « P! Contenus Guide », fiches d'écoute dans Airtable).

- `quete` : la quête à traiter (« La Voix », « L'Argent », « Les Émotions », « Les Liens »…).
- `essai` : `true` pour vérifier que l'audio de chaque épisode se trouve, sans rien transcrire ni payer.
- `question` : si elle est remplie, rien n'est transcrit. Le programme relit les transcriptions rangées de la quête et écrit la réponse dans la table Airtable « P! Questions aux transcriptions ».
- `refaire` : `true` pour réécrire les fiches déjà écrites (les transcriptions rangées ne sont jamais repayées).
- `plafond` : dépense maximale de transcription pour ce passage, en dollars (8 par défaut).

Les transcriptions complètes sont dans Supabase (table `transcriptions`), jamais dans ce dépôt ni dans le compte rendu du passage.
