# 0007 — `NoteRelationship` : modèle + DTO, sans factory

- **Statut** : Acceptée
- **Date** : 2026-12-23

## Contexte

La table `note_relationships` (doc §3.a.3) a sa propre clé primaire `id` et est
ciblée par id par `DELETE /notes/{id}/relationships/{relationshipId}`.
Question posée : le modèle, le DTO et la factory `NoteRelationship` sont-ils
nécessaires ?

## Décision

- **Modèle Eloquent : conservé (nécessaire).** Ce n'est pas un pivot : la
  ligne est adressée par son id (pas par la paire), et le service a besoin de
  relations typées (`note()`, `relatedNote()`) pour imposer les règles
  (même utilisateur, pas d'auto-lien, paire unique). Un `belongsToMany`
  auto-référentiel ne s'y prêterait pas.
- **DTO : conservé (le plus petit).** Surtout utile au
  `GET /notes/{id}/relationships` qui renvoie la note liée ; le `POST` (201)
  réutilise le même DTO sans `related_note`.
- **Factory : supprimée.** Les tests d'API passent par l'endpoint
  `POST /notes/{id}/relationships` ; les tests de service créent la ligne par
  `NoteRelationship::create()` (2 champs, 2 lignes).

## Conséquences

- Le modèle reste petit (~40 lignes) ; aucun factory mort à entretenir.
- Le contrat JSON des relations reste centralisé dans `NoteRelationshipDto`.