# Brief Claude Code : passer le site à la charte de Stéphanie (première version, 11 décembre 2026)

Statut : **brouillon**. Les écrans qui dépendent de la planche des manques ne sont pas encore dessinés : ce brief sera complété quand Cloé et Stéphanie l'auront validée. Ne pas commencer le code avant que Cloé le dise.

## À lire d'abord

- `design/charte-v1/README.md` : les règles de la charte.
- `design/charte-v1/tokens.css` et `design/charte-v1/components/bundle.css` : les seules couleurs, tailles, ombres et classes autorisées.
- `design/charte-v1/PASSATION-MAQUETTES.md` : les règles de Cloé (un bloc orange ou rose par écran, trois notes au plus, une pince par note, une carte à coins coupés, une feuille, titres en Libre Baskerville avec un ou deux mots en italique, pas d'icône dessinée).
- Le canevas des maquettes : https://claude.ai/artifact/KqCZG4Fcdpg8Lw8cKJBHRz. Chaque écran existe en téléphone (390 px) et en ordinateur (1440 px, nom en `-ordi`). **Les maquettes font foi.**
- `specs/vocabulaire.md` et le modèle du 11 décembre (« le chemin type ») pour les mots.

## Le principe

1. Les feuilles de style de la charte remplacent celles du site. Toute couleur, taille ou ombre écrite en dur dans les fichiers `*.module.css` disparaît au profit des variables de `tokens.css`.
2. Les classes `pr-*` de `bundle.css` sont reprises telles quelles. Pas de nouvelle classe qui imite un composant de la charte.
3. Les images de papeterie (pinces, feuilles) ne sont pas dans le dépôt, car leur licence reste à vérifier. Elles sont à demander à Cloé avant d'en afficher une.
4. Les photographies ne sont pas fournies : garder un emplacement neutre (`pink-soft` et une légende), comme sur les maquettes.
5. **Palette v2 (décision de Cloé et Stéphanie).** `design/charte-v1/palette-v2.css` se charge après `tokens.css` et remplace ses couleurs : bordeaux #49111e, beige #f0efea, rose #f9d1d9, orange #fa6f34, bleu #bfd5ed, blanc. Les variables gardent leur nom (`brand`, `sky`, `pink`, `orange`…), seules les valeurs changent.
6. **Répartition des couleurs**, comme sur les maquettes : le bordeaux domine (en-têtes, titres de page, boutons) ; le bleu pour les détours, les notes de consigne et l'ouverture ; le rose pour la réponse choisie et quelques bandes ; l'orange pour un seul accent par écran (le bloc citation de l'accueil, la carte postale du bilan, le bouton principal de la lettre du dimanche et de la fin du chemin). La réponse choisie (`pr-choice[aria-pressed="true"]`) passe en rose : surcharger la règle de la charte avec les variables, comme sur les maquettes.

## Écrans dessinés et prêts

| Écran | Maquettes (téléphone, ordinateur) | Page du site |
| --- | --- | --- |
| Accueil avant inscription | Accueil, Accueil-ordi | `/` |
| Questionnaire : choix | Main, Main-ordi | `/questionnaire` |
| Questionnaire : question ouverte | QuestionOuverte, -ordi | `/questionnaire` |
| La pratique : pas commencée | PratiqueDebut, -ordi | `/semaine/[n]/exercice` |
| La pratique : en cours | Pratique, Pratique-ordi | `/semaine/[n]/exercice` |
| La pratique : terminée | PratiqueFinie, -ordi | `/semaine/[n]/exercice` |
| Le détour court | DetourCourt, -ordi | bloc détour de `/semaine/[n]` |
| Le détour long | DetourLong, -ordi | bloc détour de `/semaine/[n]` |
| Le réglage du rythme | Rythme, -ordi | à créer (fin de la semaine 2, et Mon espace) |
| Le bilan du mois et la pierre | Bilan, -ordi | remplace le palier de la semaine 4 |
| La fin du chemin | Fin, -ordi | à créer |
| La lettre du dimanche | Lettre, -ordi | e-mail à créer : dire à Cloé avant de le construire si l'envoi d'e-mails n'existe pas encore |

Points d'attention :
- Le réglage du rythme, le bilan du mois, la pierre, la fin du chemin et la lettre du dimanche sont de nouvelles fonctions du modèle du 11 décembre, pas seulement un habillage. Chacune demandera son propre brief de fonctionnement avant le code.
- Le détour suit le dernier retour de Cloé : d'abord pourquoi, puis le texte de l'autrice (une seule proposition), puis l'épisode « pour aller plus loin ».

## En attente de la planche des manques

La planche « Planche des manques, à valider » propose une solution pour chacun des 10 manques de la charte. Ces écrans seront dessinés après sa validation :
- Mon chemin (semaine en cours, mois, pierres) : manques 1 et 2.
- Questionnaire : échelle de 1 à 5 : manque 4.
- On trace ton chemin, et Quand ça ne va pas : manque 7.
- Ton portrait : manque 6.
- Semaine de guide et semaine de paysage : manque 3.
- Journal de bord, carnet, article du jour : manque 5.
- La copine de voyage : manque 8.

## Ce qu'on vérifie avant de pousser

- Captures téléphone et ordinateur de chaque écran, comparées aux maquettes.
- Aucune couleur en dur (`grep -E "#[0-9a-fA-F]{3,6}"` dans les `*.module.css` touchés).
- Le contraste des textes et l'anneau de focus clavier de 3 px.
- Les tests existants passent.
