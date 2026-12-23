# 0008 — Le WAF est hors du repository

- **Statut** : Acceptée
- **Date** : 2026-12-23

## Contexte

Le diagramme de la doc (§3.a.1) place un « Pare-feu / WAF » devant l'API.
Question posée sur sa nature et sa relation éventuelle avec
`AppServiceProvider`.

## Décision

Le WAF est une **affaire de déploiement**, pas de code applicatif : c'est un
reverse proxy (ex. Nginx + ModSecurity ou un WAF cloud — solution générique,
non propriétaire, comme l'écrit la doc) placé **devant** l'API. Aucune classe
PHP n'« est » le WAF. La couche applicative repose sur les middlewares Laravel
(Sanctum, CORS, throttle) — la seconde couche de défense (§5.5).

## Conséquences

- Rien à implémenter dans ce repository ; la configuration WAF figurera au
  déploiement production.
- `AppServiceProvider` n'a aucun rôle lié au WAF (ADR 0004).