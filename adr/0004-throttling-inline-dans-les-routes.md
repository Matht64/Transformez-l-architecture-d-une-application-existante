# 0004 — Throttling inline dans les routes, `AppServiceProvider` inchangé

- **Statut** : Acceptée
- **Date** : 2026-12-23

## Contexte

`AppServiceProvider` (provider standard de l'application, enregistré dans
`bootstrap/providers.php`) devait être modifié pour y déclarer un rate limiter
nommé `login`. Question posée : « est-ce le WAF ? » — non : le WAF est un
reverse proxy externe au repository (ADR 0008) ; `AppServiceProvider` n'a aucun
lien avec lui.

## Décision

Aucun rate limiter nommé. Le throttling est déclaré **inline dans
`routes/api.php`** : `throttle:5,1` sur `POST /auth/login`, `throttle:6,1` sur
le lien de vérification signé (comme le précisa la doc). `AppServiceProvider`
reste **inchangé** et sort de la liste des fichiers modifiés.

## Conséquences

- La limitation de débit est visible au même endroit que les routes
  (source unique de vérité).
- Rien à entretenir dans le provider.