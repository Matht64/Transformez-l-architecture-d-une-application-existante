# 0006 — Suppression de `routes/console.php`

- **Statut** : Acceptée
- **Date** : 2026-12-23

## Contexte

`routes/console.php` sert à enregistrer des commandes artisan custom
(`Artisan::command`). Le projet n'en définit aucune ; le fichier est du
boilerplate du starter.

## Décision

**Supprimer** `routes/console.php` et retirer la clé `commands:` de
`withRouting()` dans `bootstrap/app.php`.

## Conséquences

- Back-end orienté API uniquement, zéro boilerplate mort.
- Si une commande artisan devient nécessaire, il suffit de recréer le fichier
  et de réajouter `commands:` dans `bootstrap/app.php`.