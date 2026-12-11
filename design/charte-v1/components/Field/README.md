Le champ recueille un texte libre : réponse longue, prénom, e-mail.

## Structure

`pr-field` contient un `<label>` (style `label`), un `pr-input` (`<input>` ou `<textarea>`) et, au besoin, une aide en `<small>` (couleur `ink-muted`).

## À fournir

Un `id` sur le champ et un `for` sur le label. Le texte d'aide dit ce qui est attendu, jamais ce qui est interdit.

## À faire et à éviter

- Bordure en `line-strong` (3:1 au moins), fond `surface-raised`, `radius-sm`.
- Pour une seule adresse e-mail, utiliser `pr-mail` : un champ en pilule avec un bouton rond à flèche (`radius-pill`, fond `brand`) qui envoie. Le bouton porte un `aria-label` ("Envoyer") et la flèche est une icône au trait de 1,5px.
- Le label reste visible, il ne se remplace pas par un placeholder.
- Un message d'erreur dit quoi corriger, en `ink` précédé du mot "Erreur" : pas de rouge seul.
