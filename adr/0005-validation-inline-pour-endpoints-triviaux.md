# 0005 — Validation inline pour les endpoints triviaux

- **Statut** : Acceptée
- **Date** : 2026-12-23

## Contexte

La doc (§5.3) prône « une Form Request par action d'écriture ». Certains
endpoints ont une validation triviale (1 à 2 champs).

## Décision

Form Requests pour toutes les actions d'écriture non triviales (13 classes dans
`app/Http/Requests/` : `Auth` ×4, `Note` ×4, `Settings` ×3, `Tag` ×2).
En revanche, `POST /auth/confirm` et `POST /auth/resend-verification` sont
validés **inline** dans la méthode du contrôleur.

## Conséquences

- Deux classes quasi vides évitées (KISS).
- La règle « une Form Request par action d'écriture » s'applique là où la
  validation porte réellement.