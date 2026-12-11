# Refaire les maquettes avec la charte de Stéphanie : état au 11 décembre 2026

Ce dossier contient la charte visuelle de Stéphanie (export du 11 décembre) et trois écrans pilotes.
Les images de la charte (pinces, feuilles, textures) ne sont PAS dans ce dépôt : il est public et leur licence reste à vérifier. Elles sont dans le zip de Stéphanie et déjà chargées sur le canevas.

## Où sont les choses

- `README.md` : les règles de la charte (couleur, typographie, mise en page, carnet et bureau).
- `tokens.css`, `tokens.json` : les tokens. `components/bundle.css` : les classes `pr-*`.
- `components/*/README.md` : la fiche de chaque composant (Band, Button, Clip, Field, Hero, Note, Question, Sheet, Split, Tag).
- `assets/*/README.md` : comment utiliser les pinces et les feuilles.
- `pilotes/` : les trois écrans déjà faits, au format du canevas Claude Design.
- Canevas des nouvelles maquettes : https://claude.ai/artifact/KqCZG4Fcdpg8Lw8cKJBHRz
  Les deux feuilles de style y sont chargées : `/_blob/b3a06944460b4551a0c015c1c3e0bf91` (tokens) et `/_blob/ae10f9897ac7c0efaefa466a898771fa` (composants). Pince noire : `/_blob/5e8fa1d84ccf4c84f4e068957f744bcd`. Pince pastel bleue : `/_blob/3006f647839849aa08246c6e6d2e5871`. Feuille quadrillée à ruban : `/_blob/53d9ea3fb1647320a1ad65c237693c63`.
- Anciennes maquettes (app de fin novembre) : `design/*.html`, et le canevas https://claude.ai/artifact/2iRnsapjTkJrugcFUtBb3C

## Les règles de Cloé (à respecter sans exception)

- Uniquement les tokens et les classes `pr-*`. Aucune couleur, taille ou ombre écrite en dur.
- Un seul bloc orange ou rose par écran. Une seule bande fern par page.
- 3 notes au plus par écran, une pince par note, uniquement les images de la charte.
- Une seule carte à coins coupés et une seule feuille (Sheet) par écran.
- Titres en Libre Baskerville regular, avec 1 ou 2 mots en italique. Boutons en pilule.
- Pas de dégradé, pas d'emoji, pas d'icône dessinée (un mot à la place).
- Tutoiement, ton direct, pas de tiret long.
- Si la charte ne couvre pas un besoin, le dire à Cloé avant d'inventer un style.

## Ce que la charte ne couvre pas (posé à Cloé le 11 décembre, pas encore tranché)

1. L'en-tête et le menu une fois connectée (la charte met le nom en 44 px ; les pilotes le mettent en 32 px, écart à valider).
2. La progression sur Mon chemin : semaines faites, en cours, à venir, et les pierres.
3. Le lecteur audio (mots « Écouter » et « Pause », mais pas de barre d'avancement).
4. Les curseurs et échelles (« Comment tu vas », phrases notées de 1 à 5).
5. Les cartes de contenu en liste (article du jour, guide, journal, carnet).
6. Ton portrait : un graphique, sans règle de couleur pour les données.
7. Les états : chargement, erreur, écran vide, confirmation, « Quand ça ne va pas ».
8. La copine de voyage : messages et e-mail.
9. Les photographies : la charte en demande, aucune n'est fournie (emplacements à remplir).
10. Le champ e-mail en pilule repose sur une flèche dessinée : remplacé par un champ et un bouton « Envoyer ».

Recommandation faite à Cloé : proposer une solution par manque sur une planche à part, avec les seuls tokens existants, à faire valider par Stéphanie.

## Quels écrans refaire

Recommandation faite à Cloé (pas encore confirmée) : ne pas rhabiller les 62 anciennes maquettes une à une, mais dessiner les écrans du modèle décidé le 11 décembre (voir le doc « le chemin type » : https://claude.ai/artifact/HxK3eiZgBha6WMvHK1fP8k et la page des parcours : https://claude.ai/artifact/4dtwmU7rPhdUWyXmf1t7Bk).

Liste proposée, chaque écran en téléphone (390) puis en ordinateur (1440) :

| Écran | Fait |
| --- | --- |
| Accueil avant inscription | pilote téléphone |
| Questionnaire : choix | pilote téléphone |
| Questionnaire : échelle de 1 à 5 | non (manque 4) |
| Questionnaire : question ouverte | non |
| On trace ton chemin (attente) | non (manque 7) |
| Ton portrait | non (manque 6) |
| Mon chemin (semaine en cours, mois, pierres) | non (manques 1 et 2) |
| Semaine de guide (contenu à écouter ou à lire) | non (manque 3) |
| Semaine de paysage (conversation de 20 minutes) | non (manque 3) |
| La pratique : pas commencée, en cours, terminée | en cours : pilote téléphone |
| Le détour (court et long) | non |
| Le réglage du rythme : Trop, Juste, J'en veux plus | non |
| Le bilan du mois et la pierre | non |
| Le journal de bord | non (manque 5) |
| Le carnet | non (manque 5) |
| L'article du jour | non (manque 5) |
| La copine de voyage : proposition, attente, trouvée | non (manque 8) |
| Quand ça ne va pas | non (manque 7) |
| Fin du chemin : questionnaire refait, avant et après | non |
| La lettre du dimanche (e-mail) | non |

## Vocabulaire à utiliser dans les maquettes

chemin, quête, guide, paysage, pratique, détour, carnet, copine de voyage, cercle, pierre, journal de bord, bilan du mois, « ton portrait ».
À ne plus écrire : halte, palier, geste, Tirer le fil, bibliothèque, « ta carte ».
