# Brief V0.15 : déposer un audio, et les détours

Cloé, 29 novembre. Deux parties. La première sert tout de suite (Cloé enregistre ses pauses guidées et ses paysages). La seconde ajoute un format.

Maquettes : `design/Detour.html` (mobile) et `design/D-Detour.html` (ordinateur).
Vocabulaire : `specs/vocabulaire.md` (le mot « détour » y est ajouté).

## 1. Une page pour déposer un audio

Aujourd'hui un audio doit être rangé à la main dans `public/audio/`. Cloé n'est pas développeuse : elle doit pouvoir déposer un fichier elle-même, sans passer par le code.

**Où.** Une page `/equipe/audios`, réservée à l'équipe (même protection que `/equipe/retours`), avec un lien depuis `/equipe`.

**Ce qu'elle voit.** Une seule liste, en trois groupes, de tout ce qui attend une voix :

- **Les pauses guidées** : les lignes de `P! Pratiques` qui ont un guidage (les trois de `GUIDES_PREVUS` pour commencer).
- **Les paysages** : les six épisodes créés par Présente !.
- **Les détours** : les lignes de la table `P! Détours` (partie 2).

Pour chaque ligne : son titre, « Pas encore d'audio » ou un petit lecteur pour réécouter ce qui est en ligne, et un bouton « Déposer un audio » (ou « Remplacer »).

**Le dépôt.** Elle choisit un fichier sur son ordinateur ou son téléphone (mp3, m4a, wav ; 60 Mo maximum). Pendant l'envoi : une barre d'avancement. À la fin : « C'est en ligne. » et le lecteur. En cas d'erreur, une phrase qui dit quoi faire (« Le fichier dépasse 60 Mo. Exporte-le en mp3 et recommence. »).

**Technique.**

- Les fichiers vont dans Supabase Storage, dans un bucket `audios`. Lecture publique (ce sont des audios du parcours, sans donnée personnelle), écriture réservée au serveur. L'envoi se fait du navigateur vers Supabase avec une adresse d'envoi signée fournie par le serveur, pour ne pas buter sur la limite de taille des fonctions Vercel.
- Nom du fichier rangé : `{type}/{identifiant}-{horodatage}.{ext}`. On ne supprime pas l'ancien quand on remplace.
- Une table Supabase `audios` garde le lien : `type` (pause, paysage, detour), `cle` (l'identifiant Airtable de la ligne, ou le nom du paysage), `chemin`, `duree_secondes`, `voix` (cloe, synthese), `depose_le`. Le site lit cette table pour savoir quel audio jouer. On n'écrit pas dans Airtable depuis le site (il reste en lecture seule).
- Ordre de recherche d'un audio : la table `audios`, sinon le champ « Audio (fichier) » et `public/audio/` comme aujourd'hui, sinon l'enregistrement provisoire en mode test.
- La durée est lue par le navigateur au moment du dépôt et enregistrée, pour afficher « 12 minutes » sans la saisir.
- Au dépôt, Cloé coche « Ma voix » ou « Voix de synthèse ». Si c'est une voix de synthèse, le lecteur affiche toujours la mention (voir partie 2).

Donner à Cloé, dans la conversation, le SQL à lancer dans Supabase (table, bucket, règles), prêt à copier.

## 2. Les détours

**Ce que c'est.** Un contenu en plus, dans une semaine de halte. Deux éléments :

1. un **épisode audio** de 8 à 15 minutes qui explique le fond d'une idée (généré avec NotebookLM, voix de synthèse) ;
2. un **court texte** de 150 à 250 mots, écrit par nous à partir d'une ou d'un philosophe, à lire ou pas.

**La règle d'or : il ne compte pas.** Le détour n'est pas une étape. Il n'apparaît ni dans le fil d'Ariane, ni dans les segments du mois, ni dans « Maintenant », ni dans « Ensuite ». Ne pas l'ouvrir ne retarde rien et ne laisse aucune trace d'inachevé. Aucun rappel, aucune notification.

**Quand.** Une halte sur deux : la **semaine 2** de chaque mois (la semaine 4 a déjà le palier). Donc trois détours sur un chemin, un par quête. Si aucun détour « Validé » n'existe pour la quête du mois, on prend un détour « Fil rouge » ; s'il n'y en a pas non plus, le bloc n'apparaît pas, sans rien dire.

**Où.** Sur la page de la semaine de halte, sous l'épisode du paysage et la pause guidée. Jamais au-dessus.

**Ce qu'on affiche** (voir la maquette) :

- une carte rose pâle, avec « Un détour, si tu veux » et une petite étiquette « en plus » ;
- le titre, et la phrase « En une phrase » ;
- le lecteur : « Écouter l'épisode », la durée ;
- sous le lecteur, toujours, quand la voix est de synthèse : « Épisode généré avec une voix de synthèse, à partir de textes choisis par Présente !. » ;
- le texte replié par défaut : un lien « Lire le texte (2 minutes) » qui le déplie sur place, puis « Replier le texte » ;
- sous le texte : « D'après {Autrice ou auteur}, *{Source}*. » ;
- un lien « Garder une phrase dans mon carnet » : il ouvre un champ d'une ligne, et la phrase part dans Mon carnet avec l'origine « Détour : {titre} ». C'est la seule trace possible.

**Les données.** Table Airtable `P! Détours` (`tbl9aiAVLmk5qtPjZ`), en lecture seule pour le site :

| Champ | Identifiant |
|---|---|
| Titre | `fldes0VuVp64jSd0H` |
| Quête | `fldZqlOpBn4hpm7sK` |
| Statut (Proposé, Validé, Retiré) | `fld9PE80boSLicjgQ` |
| En une phrase | `fldAsqdycl4JiypiY` |
| Texte | `fldt99WLSXg1fUYhx` |
| Autrice ou auteur | `fldxaAMOmWM02yDnj` |
| Source | `flduW0PglIVPrAEpd` |
| Durée (min) | `fldrlBBQrYwuKxTt1` |
| Voix | `fld3E40kUH9A1GgZf` |

Seuls les détours « Validé » sont montrés. L'audio vient de la table `audios` (partie 1). Un détour sans audio s'affiche quand même, avec le texte seul.

**Mesure.** Dans les statistiques de l'équipe, deux compteurs seulement : combien de fois un détour a été affiché, combien de fois l'épisode a été lancé ou le texte déplié. Des nombres, jamais qui.

**Mode test.** Avec « Passer à la semaine suivante », les testeuses doivent tomber sur un détour dès la semaine 2.

## Ordre de travail

1. La page « Déposer un audio », pour les pauses guidées et les paysages. Dire à Cloé quand elle peut déposer.
2. Les détours.
