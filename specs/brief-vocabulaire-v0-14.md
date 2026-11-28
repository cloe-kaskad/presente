# Brief Claude Code V0.14 : guides, haltes et paysage (la fin des « mondes »)

Cloé a tranché le vocabulaire : on ne parle plus de « mondes ». La référence est `specs/vocabulaire.md` : la lire en entier avant de commencer, et s'y tenir pour tous les textes à venir.

C'est un changement de mots, pas de fonctionnement : le chemin, les semaines et les épisodes restent les mêmes. Faire en deux étapes, pousser sur main, dire à Cloé où regarder.

## Étape 1 : « monde » devient « paysage »

Tout ce que l'utilisatrice peut lire. Les noms techniques (`mondes`, `MondeId`, `monde_accroche`, colonnes Supabase, champ « Monde » d'Airtable) ne changent pas.

- **Les noms** : dans `lib/questionnaire/contenu.ts`, les six noms affichés deviennent ceux du tableau « Les six paysages » de `specs/vocabulaire.md`. Prévoir une forme courte (« l'Histoire ») et une forme complète (« Le paysage : l'Histoire »).
- **Les étiquettes de semaine** (`lib/semaines/etiquettes.ts`) : « Semaine 2 · monde Histoire » devient « Semaine 2 · halte, le paysage : l'Histoire ».
- **La page de la semaine** (semaines 2 et 4) : au-dessus du titre de l'épisode, « Une halte pour regarder le paysage ». Dans le lecteur, « Monde · Histoire » devient « Le paysage : l'Histoire · Créé par Présente ! ».
- **Ma carte** :
  - « Ton chemin : trois quêtes, trois mondes. » devient « Ton chemin : trois quêtes, et le paysage autour. »
  - « Ton monde du mois » devient « Le paysage du mois ».
  - « Choisi pour toi parmi 6 mondes. » devient « Choisi pour toi parmi six paysages. »
  - « Un monde, c'est un podcast pour comprendre d'où ça vient. » devient « Le paysage, c'est un épisode créé par Présente ! pour comprendre d'où ça vient. »
  - « Le premier épisode de ton monde Histoire. » devient « Une première halte pour regarder le paysage : l'Histoire. »
  - « Tes 3 mondes : 6 épisodes de podcast originaux » devient « Six haltes pour regarder le paysage : six épisodes créés par Présente ! ».
- **L'écran « On trace ton chemin »** : « On cherche les mondes qui éclairent ton histoire. » devient « On regarde le paysage autour de tes quêtes. »
- **Mon chemin, le fil d'Ariane, le carnet, le palier, les emails** : chercher toutes les autres occurrences visibles et les remplacer dans le même esprit. Faire la liste de ce qui a été changé dans le compte rendu.
- **Le moteur d'écriture** (`prompts/moteur-ecriture.md`) : ajouter une courte section « Le vocabulaire du parcours », qui reprend le tableau des mots, et interdire « monde » et « mondes » dans les textes produits (les ajouter aux vérifications automatiques). Les emplacements `monde_pourquoi` et `monde_accroche` gardent leur nom, mais leurs consignes parlent de « paysage ». Les textes déjà écrits pour les cartes existantes contiennent peut-être « monde » : les régénérer pour les comptes de test, ou les corriger à l'affichage.
- **La phrase de pont** : sur la page d'une halte, sous « Une halte pour regarder le paysage », une phrase qui relie le paysage à sa quête du mois. Sept quêtes, six paysages : 42 phrases, que Claude (côté design) écrira dans `lib/catalogue/ponts.json`. En attendant le fichier, ne rien afficher.

## Étape 2 : les « guides »

- **La ligne « En guide cette semaine »** : sur la carte d'un contenu (Mon chemin, page de la semaine, fil d'Ariane), au-dessus du titre : « En guide cette semaine : Carole Muller ». Le nom du podcast ou de l'émission reste affiché en dessous, comme aujourd'hui.
- **D'où vient le nom** : nouveau champ « P! Guides » de la table des contenus hors médiathèque (`tblVAGua7hcNY49W1`, champ `fld1sMI31O8NlgF5y`). Rempli pour 20 contenus. Champ vide : la ligne ne s'affiche pas, rien d'autre ne change.
- La formule « En guide » ne s'accorde pas : elle sert pour une ou plusieurs personnes, femmes ou hommes. Ne pas écrire « ta guide » ou « ton guide » dans le code.
- **L'étape de la semaine** s'appelle « Écouter » ou « Regarder » (selon le type du contenu), avec le nom de la guide en dessous. Plus de « Podcast écouté ».
- **Le mot « guide » est réservé aux personnes.** Pour les audios de Cloé : « pause guidée » reste, « Écouter le guidage » devient « Écouter la pause », « Guidé par Cloé » devient « À la voix de Cloé ».
- **Le script de transcription** (brief V0.13, point 3) : quand il écrit les questions d'un contenu, il remplit aussi « P! Guides » (le prompt `prompts/questions-contenu.md` rend maintenant un champ `guides`).

## À vérifier

- Une recherche de « monde » dans tout ce qui s'affiche ne trouve plus que le mot au sens courant (« tout le monde », « le monde entier »).
- Les tests passent, y compris ceux du moteur d'écriture.
