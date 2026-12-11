La question présente une interrogation à la participante, avec des choix de réponse.

## Structure

- Un `pr-label` : la position dans le parcours ("Quête 2 sur 7").
- `pr-question__text` : la question en `accent` (Libre Baskerville italique).
- `pr-choices` : une liste de boutons `pr-choice`. Le choix sélectionné porte `aria-pressed="true"` et prend le fond `sky`.

## À fournir

Le texte de la question (140 caractères au plus) et 2 à 5 réponses courtes. Le parent gère l'état sélectionné et l'envoi.

## À faire et à éviter

- Une question par écran. Largeur maximale `measure`.
- La question est la seule chose en serif italique de l'écran : pas de réponse ni de consigne en serif.
- Ne pas utiliser le rouge pour une réponse jugée fausse : ici il n'y a pas de bonne ou de mauvaise réponse.

Les choix de réponse ont des angles très arrondis (`radius-lg`, 20px), à la différence des boutons et des notes (`radius-sm`).
