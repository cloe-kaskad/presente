Présente ! est la plateforme de formation et de questionnement de Liberté, Chérie !. Son design est celui d'un carnet posé sur un bureau : de la feuille, quelques notes, de grandes bandes de couleur franche, des titres en serif dont un mot passe en italique, et un texte net. Il doit se distinguer des sites faits sur le même moule : peu d'ornements, des blocs bien calés, de la couleur en aplat.

## Contenu et ton

- Écris court et direct. Une idée par phrase, un verbe d'action sur chaque bouton ("Commencer", "Continuer", "Envoyer").
- Pose les questions à la participante avec le style `accent` (Libre Baskerville italique). Les titres sont en Libre Baskerville, le texte en DM Sans.
- Choisis une adresse (tu ou vous) avec les fondatrices, puis garde-la partout. Exemples de ce guide en tutoiement : à confirmer.
- Pas d'emoji, pas de points d'exclamation en série, pas de formules de vente. Une consigne se lit comme une consigne.
- Casse : phrase normale pour les titres et boutons, majuscules uniquement pour le style `label`.

## Couleur

- Dominante bordeaux : `brand` (Scarlet) et `brand-deep` couvrent au moins 40 % des grandes surfaces d'une page. Une page s'ouvre sur une photographie, puis une bande `brand-deep`.
- Cornflower (`sky`, `sky-soft`) est le second ton : bandes pleine largeur, notes et fond de réponse sélectionnée, environ un quart de la page.
- `surface` est un beige clair qui donne la respiration, environ un quart. `surface-raised` est le blanc de ce qui est posé dessus (notes, champs, cartes).
- `orange` (Poinsettia) et `pink` (Macaroon) sont des accents : un seul bloc orange ou rose par écran, jamais en grande bande. `fern` (vert olive) : une bande ou une note par page au plus.
- Le texte prend toujours le `on-*` de son fond : `ink` sur `surface` et `surface-raised`, `on-brand` sur `brand`, `on-brand-deep` sur `brand-deep`, `on-sky` sur `sky` et `sky-soft`, `on-orange` sur `orange`, `on-pink` sur `pink` et `pink-soft`, `on-fern` sur `fern`. `ink-muted` ne s'utilise que sur `surface` et `surface-raised`.
- `orange` en texte sur `surface` ne tient que 3,5:1 : le réserver aux fonds et aux textes de 24px et plus.
- Pas de dégradé. Pas de transparence sur les aplats.
- Les deux thèmes (clair et sombre) partagent `sky`, `sky-soft`, `orange`, `pink`, `pink-soft`, `fern` et `brand-deep` : seuls les fonds, `brand`, `ink` et le texte changent.
- `brand-deep`, `sky-soft` et `pink-soft` sont dérivés de la palette (versions plus profonde ou plus claire) : les autres valeurs viennent telles quelles des maquettes de couleurs.

## Typographie

- Libre Baskerville regular pour les titres (`display-xl` à `h2`), avec un ou deux mots en italique (`<em>`) qui portent l'idée : "Rien de grand ne se construit *seule*". Jamais un titre entièrement en italique, jamais de gras. DM Sans pour le texte (`body-lg`, `body`, `small`) et `h3`. Inter pour l'interface (`label`, `button`, `caption`). `accent` et `accent-sm` (italique seul) servent aux questions et aux citations. Jamais de serif en paragraphe.
- Boldonse est exclue de la marque.
- Titres sur trois lignes au plus, avec `text-wrap: balance`. Alignés à gauche ; centrés seulement dans une bande pleine largeur, entourés de leurs étiquettes. Largeur de texte courant : `measure`.
- Sous 640px : `display-xl` passe à 48px, `display` à 40px.

## Mise en page : le calage des blocs

- Grille de 12 colonnes, contenu centré dans `layout-max`, gouttière `space-6` (`space-4` sur mobile). Chaque bloc commence et finit sur une colonne.
- Une page est une suite de bandes pleine largeur qui alternent les couleurs : `brand-deep`, `surface`, `sky`, `surface`, `brand`. Padding vertical d'une bande : `space-24` sur ordinateur, `space-12` sur mobile.
- L'ouverture est une photographie en plein cadre (composant `Hero`) avec une carte à coins coupés posée en haut à gauche : titre, chapô, champ e-mail. En-tête minimal au-dessus : le nom à gauche, quelques liens, puis un bouton `pr-btn--line` et un bouton `pr-btn--brand` à droite.
- La bande qui suit est en `brand-deep` : un titre centré, ses étiquettes (`Tag`) placées autour, un paragraphe, puis trois colonnes avec une icône au trait, un titre et un texte. Elle est suivie d'un bloc photographie et citation (`Split`).
- Au sein d'une bande, les blocs sont alignés bord à bord sur la grille, séparés par un filet d'1px en `line` ou par `space-8`. Pas de blocs flottants décalés au hasard.
- Rayons : `radius-none` pour les bandes et les blocs, `radius-sm` pour les notes, `radius-md` pour les photographies, `radius-lg` pour les choix de réponse, `radius-pill` pour les boutons, les étiquettes et le champ e-mail, `radius-cut` (coins coupés à 45°) pour la carte d'ouverture et le bloc citation. Une seule carte à coins coupés par écran.

## Carnet et bureau

- Une note est un rectangle posé : `surface-raised`, `sky` ou `pink`, `radius-sm`, `shadow-note`, légèrement inclinée (au plus 1,5° dans un sens ou l'autre). 3 notes au plus par écran, texte à plat. Une note peut être tenue par une pince de papeterie (groupe d'assets `Papeterie`, voir le composant `Clip`) : une seule pince par note. Pas de punaise ni de ruban adhésif dessinés : les rubans visibles sont ceux des photographies du groupe `Papier`.
- Une feuille de papier (composant `Sheet`, groupe `Papier`) remplace une note pour un texte un peu plus long : feuille quadrillée, déchirée ou lignée, avec son ruban ou ses perforations. Une feuille par écran au plus.
- Les textures de papier (`texture-papier-creme`, `texture-papier-gris`) servent de fond d'une bande ou d'une feuille, mêlées à `surface` par multiplication. Une section sur texture par page, comme pour le papier quadrillé.
- Le papier quadrillé sert de fond à une seule section par page : carreaux de 24px en `line` sur `surface` (`background-image: linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px); background-size: 24px 24px;`).
- Une photographie peut être cadrée comme un tirage : bordure `surface-raised` de `space-2`, `shadow-note`.
- Les étiquettes en contour (`Tag`) nomment de vrais thèmes ("+ Argent", "+ Corps") et se posent autour d'un titre centré, jamais seules comme décor.
- Hors ces photographies de papeterie, ces étiquettes et ces icônes au trait, aucun autre ornement : pas de pastilles, d'étoiles, de formes décoratives, de trait de soulignement dessiné.

## Images

- Photographies de femmes, naturelles, lumière douce, léger grain. Plein cadre dans un bloc, ou en tirage.
- Pas d'illustrations vectorielles génériques ni de photos de banque d'images posées.

## Icônes et logo

- Les icônes sont au trait de 1,5px, sans remplissage, en `ink` ou `on-*` du fond. Elles ouvrent un bloc d'information (trois en ligne, avec un titre et un texte) ou servent une action (fermer, flèche, retour). Aucune icône décorative seule. Le jeu d'icônes reste à fournir : ne pas en dessiner.
- Aucun logo fourni à ce jour : le nom "Présente !" est composé en `display-xl` ou `h1` tant que le logo n'est pas ajouté dans les assets. Ne pas en dessiner un.

## États et mouvement

- Focus clavier : anneau de 3px plein en `focus`, décalé de 3px, sur tous les éléments interactifs.
- Survol : le fond du bouton passe à la teinte voisine (`brand` vers `brand-deep`). Transition de couleur de 150ms, rien d'autre. Pas d'animation d'entrée ni de défilement.

## Composants

`Button`, `Note`, `Clip`, `Sheet`, `Tag`, `Hero`, `Split`, `Band`, `Question` et `Field` sont des classes CSS (préfixe `pr-`) dans `components/bundle.css`. Chacun a sa fiche et son aperçu. Ils s'appuient uniquement sur les tokens ci-dessus.
