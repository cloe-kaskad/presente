La bande est la section pleine largeur qui structure une page : un fond de couleur, un contenu calé dans `layout-max`.

## Variantes

- `pr-band pr-band--deep` : bordeaux profond, pour l'ouverture et le pied de page (texte `on-brand-deep`).
- `pr-band pr-band--brand` : bordeaux (texte `on-brand`).
- `pr-band pr-band--sky` : cornflower, gris-bleu (texte `on-sky`).
- `pr-band pr-band--fern` : vert olive, une par page au plus (texte `on-fern`).
- `pr-band pr-band--paper` : la feuille (texte `ink`). Ajouter `pr-grid-paper` sur une seule bande par page pour le papier quadrillé.

Le contenu va dans un enfant `pr-band__in`. Un `pr-label` en majuscules peut ouvrir la bande.

## À fournir

Un titre (`display`, `h1` ou `h2`) et le contenu de la bande, aligné sur la grille de 12 colonnes.

## À faire et à éviter

- Alterner les couleurs de bandes ; deux bandes `brand` ou `deep` ne se suivent pas.
- Bordeaux au moins 40 % de la page, cornflower environ un quart.
- Pas de dégradé ni d'image décorative dans le fond d'une bande.
