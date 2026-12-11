La feuille est une page de papier posée sur la page : une image détourée qui porte ses bords, son ruban ou ses perforations, avec du texte écrit dessus.

## Structure

`pr-sheet` est un conteneur dont le fond est une image du groupe d'assets `Papier`, passée par la variable `--sheet-img` (par exemple `style="--sheet-img:url(/_blob/<id>); --sheet-ratio:1600 / 1149; --sheet-pad:22% 8% 8% 14%"`). Le rapport et la marge d'écriture de chaque feuille sont dans la fiche `assets/Papier`. Il contient un `h3` et un paragraphe.

Pour un fond de bande en papier, `pr-paper` avec `--paper-img` (une texture du groupe `Papier`) : la texture se mêle au fond `surface`.

## À fournir

Une feuille du groupe `Papier` et un texte court (40 mots au plus) qui tient dans la zone d'écriture. Pas de texte sur les perforations ni sur le ruban.

## À faire et à éviter

- Une feuille par écran au plus, en plus des notes éventuelles. Ne pas empiler une feuille et 3 notes.
- Inclinaison de 1° au plus, `--sheet-ratio` toujours renseigné pour que la feuille garde ses proportions.
- Pas d'ombre autre que `drop-shadow` : l'image est détourée.
- Largeur de 360 à 700px.
