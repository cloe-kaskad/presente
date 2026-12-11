Le bouton déclenche une action : une seule action principale par écran, en `pr-btn--brand`.

## Variantes

- `pr-btn pr-btn--brand` : action principale (fond `brand`, texte `on-brand`). Au survol, le fond passe à `brand-deep`.
- `pr-btn pr-btn--orange` : l'unique accent orange de l'écran, pour une action qui compte (fond `orange`, texte `on-orange`).
- `pr-btn pr-btn--line` : action secondaire, contour d'1,5px dans la couleur du texte du fond. À utiliser sur `surface`, `sky` ou `brand-deep`.

## À fournir

Un libellé court à l'infinitif ou à l'impératif ("Commencer", "Continuer"), sur un élément `<button>` ou `<a>`. Pas d'icône.

## À faire et à éviter

- Un bouton `pr-btn--brand` par bande au plus.
- Ne pas poser un bouton `pr-btn--brand` sur un fond `brand` : prendre `pr-btn--line`.
- Les boutons sont en pilule (`radius-pill`), comme le champ e-mail et les étiquettes.
