# 0001 — Contrôleurs sans sous-dossier `Api/`

- **Statut** : Acceptée
- **Date** : 2026-12-23

## Contexte

La documentation impose 4 contrôleurs (`Auth`, `Settings`, `Note`, `Tag`). Un
sous-dossier `app/Http/Controllers/Api/` avait été proposé pour séparer les
contrôleurs API des contrôleurs web.

## Décision

Les 4 contrôleurs sont placés **directement dans `app/Http/Controllers/`**.
Le contrôleur de base `Controller` (existant) porte les helpers d'enveloppe
`success()` / `error()`.

## Conséquences

- Un niveau de dossier en moins ; le contrôleurs web disparaissent au nettoyage
  (doc §4.3), donc pas d'ambiguïté durable dans le même dossier.
- OCP conservé : un nouveau cas d'usage = un nouveau contrôleur dans ce dossier.