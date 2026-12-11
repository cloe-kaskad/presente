Feuilles, note lignée et textures de papier. Les feuilles sont des images détourées (fond transparent, WebP) qui portent déjà leur ruban adhésif ou leurs perforations : le texte se pose dessus avec le composant `Sheet`. Les textures sont des photographies de papier sans bords.

| Fichier | Rapport (largeur / hauteur) | Zone d'écriture conseillée |
| --- | --- | --- |
| `feuille-quadrillee-ruban` | 1600 / 1149 | à droite des perforations (14 % de marge à gauche), sous le ruban (22 % en haut) |
| `feuille-quadrillee-dechiree` | 1500 / 1579 | sous les perforations du haut (14 % en haut) |
| `feuille-quadrillee-dessinee` | 1500 / 1114 | sous les perforations du haut (16 % en haut), carreaux beige dessinés |
| `note-lignee-ruban-rose` | 1400 / 1466 | sous le ruban rose (20 % en haut) |
| `texture-papier-creme` | 2368 / 1598 | fond de bande, en `background-blend-mode: multiply` sur `surface` |
| `texture-papier-gris` | 2368 / 1718 | fond de bande ou de note, en `multiply` |

- Afficher une feuille à 360 à 700px de large. Au-delà, la définition baisse.
- Une feuille et une texture par écran au plus, comme une seule section sur papier quadrillé. Les rubans de ces feuilles remplacent les rubans dessinés : ne pas en ajouter d'autres.
- L'ombre se pose en CSS (`filter: drop-shadow`). Les textures ne sont pas répétables sans raccord : les étirer en `cover`.
- Licence à vérifier avant publication.
