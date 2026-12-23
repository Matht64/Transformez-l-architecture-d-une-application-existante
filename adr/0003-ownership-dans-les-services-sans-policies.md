# 0003 — Ownership dans les services, sans Policies

- **Statut** : Acceptée
- **Date** : 2026-12-23

## Contexte

Le §5.5 de la doc cite les « Policies » pour garantir qu'un utilisateur
n'accède qu'à ses propres notes et relations (`403` sinon). Un dossier
`app/Policies/` avec `NotePolicy` avait été proposé.

## Décision

**Pas de Policies.** La règle d'ownership est une règle métier portée par les
notes (comme la doc l'écrit elle-même pour les relations, §5.3 note KISS) : elle
vit dans `NoteService` — requêtes scopées à `user_id`, `404` si introuvable,
`403` si la note appartient à un autre utilisateur.

## Conséquences

- Une couche en moins (KISS) ; les règles restent testables en test de service.
- Le contrat REST est inchangé : mêmes codes `403` / `404`.
- À faire : aligner le §5.5 de `documentation-architecture.md` sur cette
  décision en fin de phase back-end.