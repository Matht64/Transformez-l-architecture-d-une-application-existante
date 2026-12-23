# 0002 — DTO plutôt que API Resources

- **Statut** : Acceptée
- **Date** : 2026-12-23

## Contexte

La documentation parle d'« API Resources » pour formater les réponses JSON.
L'équipe préfère le terme et la forme **DTO** (Data Transfer Object).

## Décision

Dossier `app/Http/Dto/` avec 4 classes : `NoteDto`, `NoteRelationshipDto`,
`TagDto`, `UserDto`. Chaque DTO expose :

- un constructeur statique `from(Model)` ;
- une méthode `toArray()` produisant **exactement** le contrat JSON de la doc
  (ex. `NoteDto` → `{ id, text, tags: [{ id, name }], created_at, updated_at }`).

Les DTO n'exposent jamais `password` ni `user_id`. L'enveloppe
`{ status, message, data }` est construite par le contrôleur de base.

## Conséquences

- Le contrat HTTP est explicite, documenté en une classe et testable sans le
  mécanisme de ressources de Laravel.
- `NoteRelationshipDto` embarque une `NoteDto` (`related_note`) quand la
  relation est chargée (endpoint `GET /notes/{id}/relationships`).