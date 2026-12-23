# Renote : Documentation d'architecture

**Projet** : Transformation de l'architecture d'une application existante
**Application** : Renote — créer, visualiser et organiser des notes à l'aide de tags
**Stack cible** : React (JSX) · Zustand · PHP 8.4 · Laravel 12 · API REST · SQLite
**Version** : 2.2

> **Note de version** : Etat réel du dépôt (Laravel 12, Livewire 3 + Volt, Flux UI, SQLite, Pest, CI GitHub Actions)
> et suit la trame imposée (5 sections). Décisions de périmètre : tags **many-to-many** (optionnels),
> **relations entre notes incluses**, **CRUD complet** (notes + tags) avec filtre, champ `text`
> conservé, **monorepo** (React dans `front/`), **auth complète** portée en API, **fetch** pour
> l'API front. Diagramme cible : clients en haut, front React sous le client web, et couche
> **pare-feu / WAF** générique (non propriétaire) devant l'API.

---

## 1. Introduction

Renote est une application de prise de notes : création, visualisation, modification et
suppression de notes, organisation à l'aide de tags, et relations entre notes. L'application
initiale est un monolithe Laravel *server-driven* (Livewire/Volt + Flux UI) : le serveur
génère le HTML et cumule affichage, traitement et accès aux données.

La refonte comprend quatre évolutions :

1. **Server-driven → client-driven** : React gère le rendu, le routage et les interactions côté navigateur.
2. **Découplage front/back** : deux applications indépendantes qui ne communiquent que par une API REST JSON.
3. **Back-end en MVC** : routes → contrôleurs (par cas d'usage) → services (métier) → modèles (données).
4. **State management côté front** : Zustand (stores, actions, selectors) et couche d'effets pour appels API, erreurs et cache.

Une seule API sert ainsi le web, les futures applications mobiles et d'éventuels services externes.

---

## 2. Architecture de base

### 2.1 Diagramme de composants

```mermaid
flowchart LR
    B["Navigateur"] -- "HTTP : requêtes de pages / actions Livewire\nréponse HTML" --> APP

    subgraph APP["Monolithe Laravel 12 (PHP)"]
        direction TB
        R["Routes web (sessions)"] --> C["Composants Livewire / Volt\nNotes · TagForm · Auth* · Settings*"]
        C --> FX["Flux UI (Blade) + Tailwind v4"]
        C --> M["Modèles Eloquent\nUser · Note · Tag"]
    end

    M -- "SQL via PDO" --> DB[("SQLite")]
```

Stack réelle constatée : Laravel 12 (CI en PHP 8.4), Livewire 3 + Volt, Flux UI,
Tailwind v4 + Vite, SQLite, Pest/Pint, GitHub Actions.
`resources/js/app.js` est vide : aucun JavaScript de logique côté client.

### 2.2 Points faibles constatés

| Point faible                                                                                            | Conséquence                                                                           |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **Couplage fort front/back** : l'interface dépend du rendu serveur Laravel                              | Impossible d'ajouter un client mobile ou de déployer l'un sans l'autre                |
| **Absence d'API** : aucune route REST, tout passe par des requêtes de pages                             | Aucune réutilisation par un mobile ou un service externe                              |
| **Responsabilités mélangées** : les composants Livewire cumulent état, logique, validation et affichage | Code difficile à tester et à maintenir                                                |
| **Authentification par session** (cookie)                                                               | Inadaptée aux clients mobiles et tiers                                                |
| **UI liée au rendu serveur** (Flux/Livewire)                                                            | Design et composants pas encore réutilisables par un client React ou mobile (en béta) |

Schéma actuel : `notes(id, user_id, tag_id NOT NULL, text)` — **une note = un tag obligatoire**,
un seul champ `text` ; `tags(id, name)` globaux (unicité seulement validée côté Livewire,
pas de contrainte en base). Fonctionnalités : notes (créer, lister, supprimer — **pas de
modification**), tags (créer — **pas de liste/édition/suppression**), suite auth + settings
du starter. Les **relations entre notes ne sont pas implémentées** (annoncées dans le README).

---

## 3. Architecture cible

### 3.a. Composants d'architecture

#### 3.a.1 Diagramme de composants

```mermaid
flowchart TB
    subgraph CLIENTS["Clients"]
        WEB["Web"]
        MOB["Mobile (futur)"]
        EXT["Services externes (futur)"]
    end

    subgraph FEM["Front-end Mobile"]
        direction TB
        COMP["Divers Composant"]
    end

    subgraph FE["Front-end React (front/) — client-driven"]
        direction TB
        UI["UI Components + Pages (JSX)"]
        ST["Zustand Stores<br/>auth · notes · tags · relationships"]
        SEL["Selectors"]
        EFF["Effets : appels API, erreurs, cache"]
        APIS["API Services (fetch)"]
        UI -- "déclenche (action)" --> ST
        ST --> EFF
        EFF --> APIS
        ST --> SEL
        SEL -- "données dérivées" --> UI
    end

    WEB --- FE
    MOB --- FEM

    subgraph BE["Back-end Laravel 12 (PHP 8.4) — MVC"]
        direction TB
        FW["Pare-feu / WAF (reverse proxy)<br/>ex. Nginx + ModSecurity ou WAF cloud"]
        RT["Routes API /api/v1"] --> MW["Middlewares<br/>auth:sanctum · throttle · CORS"]
        MW --> CT["Contrôleurs (1 par cas d'usage)"]
        CT --> FR["Form Requests (validation)"]
        CT --> SRV["Services métier"]
        SRV --> MOD["Modèles Eloquent"]
        CT --> RES["API Resources + handler d'exceptions JSON<br/>enveloppe status/message/data"]
    end

    WEB -- "HTTPS · REST · JSON" --> FW
    FEM -- "HTTPS · REST · JSON" --> FW
    EXT -- "HTTPS · REST · JSON" --> FW
    APIS -- "HTTP · JSON · Bearer token" --> FW
    FW --> RT
    MOD -- "SQL via PDO (Eloquent)" --> DB[("SQLite")]
```

Protocoles de communication :

- **Navigateur ↔ React** : HTML, CSS, JavaScript ;
- **React / mobile / externes ↔ API Laravel** : HTTP(S), **REST**, en traversant un **pare-feu / WAF** (reverse proxy) qui protège le périmètre ;
- **Échange de données** : **JSON** ;
- **Laravel ↔ base** : **SQL via PDO** (Eloquent) ;
- HTTPS obligatoire en production.

#### 3.a.2 Description des composants

**Front-end (`front/`, monorepo)**

| Composant             | Responsabilité                                                      |
| --------------------- | ------------------------------------------------------------------- |
| UI Components + Pages | Affichage et interactions ; aucun appel API direct.                 |
| Stores Zustand        | Source unique de vérité (données, `loading`, `error`).              |
| Actions / Effets      | Orchestration asynchrone : appels API, erreurs, cache.              |
| Selectors             | Données dérivées exposées aux composants (notes filtrées par tag…). |
| API Services (fetch)  | Seule couche qui envoie les requêtes HTTP (token, erreurs).         |

**Back-end (racine du dépôt)**

| Composant                            | Responsabilité                                                                                                                                        |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pare-feu / WAF (reverse proxy)       | Protection du périmètre : filtrage des requêtes malveillantes avant l'API (ex. Nginx + ModSecurity, WAF cloud — solution générique, non propriétaire) |
| Routes API                           | Définition des endpoints REST (`routes/api.php`).                                                                                                     |
| Middlewares                          | Authentification (Sanctum), limitation de débit, CORS.                                                                                                |
| Contrôleurs                          | Reçoivent la requête, délèguent, répondent en JSON ; pas de logique métier.                                                                           |
| Form Requests                        | Validation des données entrantes.                                                                                                                     |
| Services métier                      | Règles métier et opérations applicatives (`NoteService`, `TagService`, `AuthService`).                                                                |
| Modèles Eloquent                     | Entités et accès aux données.                                                                                                                         |
| API Resources + handler d'exceptions | Enveloppe `status/message/data` homogène, y compris en erreur.                                                                                        |

#### 3.a.3 Modèle de données cible

```mermaid
erDiagram
    USER ||--o{ NOTE : "possède"
    NOTE ||--o{ NOTE_TAG : "est taguée"
    TAG ||--o{ NOTE_TAG : "tague"
    NOTE ||--o{ NOTE_RELATIONSHIP : "source"
    NOTE ||--o{ NOTE_RELATIONSHIP : "cible"

    NOTE {
        int id PK
        int user_id FK
        text text
    }
    TAG {
        int id PK
        string name UK
    }
    NOTE_TAG {
        int note_id FK "PK composite, cascade"
        int tag_id FK "PK composite, cascade"
    }
    NOTE_RELATIONSHIP {
        int id PK
        int note_id FK "cascade, paire unique"
        int related_note_id FK "cascade, paire unique"
    }
```

- `Note` ↔ `Tag` : **plusieurs-à-plusieurs** via `note_tag` (pivots nettoyés en cascade ;
  supprimer un tag conserve les notes) ; `tags.name` **unique en base** ;
- `NoteRelationship` : lien orienté, **unique par paire**, pas d'auto-relation (règle de service) ;
- le front ne reçoit que du JSON (jamais `password` ni `user_id`).

Nature des données échangées (objet `Note` vu par le front) :

```json
{ "id": 1, "text": "Contenu de la note", "tags": [{ "id": 2, "name": "Développement" }],
  "created_at": "2026-12-01T09:00:00Z", "updated_at": "2026-12-01T09:00:00Z" }
```

Migrations requises : table `note_tag` + retrait de `notes.tag_id` (+ migration de données :
chaque `tag_id` actuel devient une ligne pivot), table `note_relationships`, index unique
`tags.name`.

### 3.b. Spécifications API REST

#### Conventions

- URL de base : `/api/v1` ; en-têtes `Accept` / `Content-Type: application/json`.
- Auth : `Authorization: Bearer <token>` (Sanctum) sur tous les endpoints protégés
  (tous sauf `register` et `login`).
- Méthodes : `GET` lire, `POST` créer, `PUT` mise à jour complète, `PATCH` partielle, `DELETE` supprimer.
- Les suppressions renvoient `200` avec `data: null` (toutes les réponses suivent l'enveloppe).

**Enveloppe standard**

```json
{ "status": "success", "message": "Note récupérée avec succès",
  "data": { "id": 1, "text": "Comprendre le MVC" } }
```

```json
{ "status": "error", "message": "Note introuvable", "data": null }
```

```json
{ "status": "error", "message": "Les données fournies sont invalides",
  "data": { "text": ["Le texte est obligatoire."] } }
```

**Codes HTTP** : `200` OK · `201` créé · `401` non authentifié · `403` interdit
(ressource d'un autre utilisateur) · `404` introuvable · `409` doublon (tag, relation, email) ·
`422` validation / règle métier · `429` trop de requêtes · `500` erreur serveur.

#### Authentification

| Méthode | URL                                     | Description                                                         | Codes         |
| ------- | --------------------------------------- | ------------------------------------------------------------------- | ------------- |
| POST    | `/api/v1/auth/register`                 | Créer un compte (`name`, `email`, `password`)                       | 201, 409, 422 |
| POST    | `/api/v1/auth/login`                    | Obtenir un token                                                    | 200, 422, 429 |
| POST    | `/api/v1/auth/logout`                   | Révoquer le token courant                                           | 200, 401      |
| GET     | `/api/v1/auth/me`                       | Utilisateur courant                                                 | 200, 401      |
| POST    | `/api/v1/auth/forgot-password`          | Email de réinitialisation (réponse identique, email présent ou non) | 200, 401, 422 |
| POST    | `/api/v1/auth/reset-password`           | Nouveau mot de passe (`token`, `email`, `password`)                 | 200, 401, 422 |
| POST    | `/api/v1/auth/confirm`                  | Re-authentification par mot de passe                                | 200, 401, 422 |
| POST    | `/api/v1/auth/resend-verification`      | Renvoyer l'email de vérification                                    | 200, 401      |
| GET     | `/api/v1/auth/verification/{id}/{hash}` | Vérifier l'email (lien signé, `throttle:6,1`)                       | 200, 401, 403 |

```json
// POST /api/v1/auth/login — requête
{ "email": "ada@mail.com", "password": "S3cret!pass" }
```

```json
// Réponse 200
{ "status": "success", "message": "Connexion réussie",
  "data": { "user": { "id": 1, "name": "Ada", "email": "ada@mail.com" }, "token": "1|a1b2c3..." } }
```

#### Settings (compte)

| Méthode | URL                         | Description                                                              | Codes         |
| ------- | --------------------------- | ------------------------------------------------------------------------ | ------------- |
| PATCH   | `/api/v1/settings/profile`  | Modifier `name` et/ou `email` (changement d'email → email à re-vérifier) | 200, 401, 422 |
| PUT     | `/api/v1/settings/password` | Changer le mot de passe (`current_password`, `password`)                 | 200, 401, 422 |
| DELETE  | `/api/v1/settings/account`  | Supprimer le compte (`password` requis)                                  | 200, 401, 422 |

L'**apparence** (clair/sombre/système) est une préférence **côté client** (localStorage),
sans endpoint — comportement identique à l'app actuelle.

#### Notes

| Méthode | URL                  | Description                                                  | Codes                   |
| ------- | -------------------- | ------------------------------------------------------------ | ----------------------- |
| GET     | `/api/v1/notes`      | Lister ses notes (tri `latest`, filtre optionnel `?tag_id=`) | 200, 401                |
| GET     | `/api/v1/notes/{id}` | Récupérer une note (avec ses tags)                           | 200, 401, 403, 404      |
| POST    | `/api/v1/notes`      | Créer une note (`text` requis, `tag_ids` optionnels)         | 201, 401, 422           |
| PUT     | `/api/v1/notes/{id}` | Modifier une note (`text`, `tag_ids`)                        | 200, 401, 403, 404, 422 |
| DELETE  | `/api/v1/notes/{id}` | Supprimer une note                                           | 200, 401, 403, 404      |

```json
// POST /api/v1/notes — requête
{ "text": "Comprendre le MVC", "tag_ids": [2] }
```

```json
// Réponse 201
{ "status": "success", "message": "Note créée avec succès",
  "data": { "id": 1, "text": "Comprendre le MVC", "tags": [{ "id": 2, "name": "Développement" }] } }
```

```json
// 404
{ "status": "error", "message": "Note introuvable", "data": null }
```

#### Tags (lexique global, comme aujourd'hui)

| Méthode | URL                 | Description                                    | Codes                   |
| ------- | ------------------- | ---------------------------------------------- | ----------------------- |
| GET     | `/api/v1/tags`      | Lister les tags (triés par nom)                | 200, 401                |
| GET     | `/api/v1/tags/{id}` | Récupérer un tag                               | 200, 401, 404           |
| POST    | `/api/v1/tags`      | Créer un tag (nom unique, `max:50`)            | 201, 401, 409, 422      |
| PUT     | `/api/v1/tags/{id}` | Modifier un tag                                | 200, 401, 404, 409, 422 |
| DELETE  | `/api/v1/tags/{id}` | Supprimer (pivots dissociés, notes conservées) | 200, 401, 404           |

```json
// POST /api/v1/tags — requête
{ "name": "Développement" }
```

```json
// Réponse 201
{ "status": "success", "message": "Tag créé avec succès", "data": { "id": 1, "name": "Développement" } }
```

```json
// 409 — doublon
{ "status": "error", "message": "Un tag portant ce nom existe déjà", "data": null }
```

#### Association tags ↔ notes

| Méthode | URL                               | Description                            | Codes                   |
| ------- | --------------------------------- | -------------------------------------- | ----------------------- |
| GET     | `/api/v1/notes/{id}/tags`         | Tags d'une note                        | 200, 401, 403, 404      |
| POST    | `/api/v1/notes/{id}/tags`         | Associer un tag (`tag_id`, idempotent) | 200, 401, 403, 404, 422 |
| DELETE  | `/api/v1/notes/{id}/tags/{tagId}` | Dissocier un tag                       | 200, 401, 403, 404      |

```json
// POST /api/v1/notes/1/tags — requête / réponse 200
{ "tag_id": 2 }
// → { "status": "success", "message": "Tag associé à la note", "data": { "note_id": 1, "tag_id": 2 } }
```

#### Relations entre notes

| Méthode | URL                                                 | Description                              | Codes                        |
| ------- | --------------------------------------------------- | ---------------------------------------- | ---------------------------- |
| GET     | `/api/v1/notes/{id}/relationships`                  | Relations d'une note (avec la note liée) | 200, 401, 403, 404           |
| POST    | `/api/v1/notes/{id}/relationships`                  | Créer une relation (`related_note_id`)   | 201, 401, 403, 404, 409, 422 |
| DELETE  | `/api/v1/notes/{id}/relationships/{relationshipId}` | Supprimer une relation                   | 200, 401, 403, 404           |

Règles : auto-relation interdite (`422`) ; doublon (`409`) ; la note cible doit exister
(`404`) et appartenir au même utilisateur (`403`).

```json
// POST /api/v1/notes/1/relationships — requête / réponse 201
{ "related_note_id": 2 }
// → { "status": "success", "message": "Relation créée avec succès",
//      "data": { "id": 1, "note_id": 1, "related_note_id": 2 } }
```

### 3.c. Data flow du state management

Pattern **Flux** (flux unidirectionnel) : *interaction → action (effet) → store →
selectors → UI*.

| Store                   | Contenu                                                |
| ----------------------- | ------------------------------------------------------ |
| `useAuthStore`          | Utilisateur, token, login/logout/register/settings     |
| `useNotesStore`         | Notes, filtre `tagId`, `loading`/`error`, actions CRUD |
| `useTagsStore`          | Tags, actions CRUD                                     |
| `useRelationshipsStore` | Relations d'une note, create/delete                    |

```mermaid
sequenceDiagram
    participant UI as UI Component
    participant A as Action (effet)
    participant S as Store Zustand
    participant SV as API Service (fetch)
    participant API as API Laravel

    UI->>A: createNote(payload)
    A->>S: set({ loading: true, error: null })
    A->>SV: notesService.create(payload)
    SV->>API: POST /api/v1/notes (Bearer)
    API-->>SV: 201 { status, message, data }
    SV-->>A: données ou erreur typée
    alt succès
        A->>S: set({ notes: [...notes, note], loading: false })
    else erreur
        A->>S: set({ error: message, loading: false })
    end
    S-->>UI: re-rendu (via selectors)
```

**Effets** (actions asynchrones des stores) : gestion centralisée des erreurs
(`401` → purge du store `auth` + redirection vers la connexion ; `422` → erreurs par
champ ; autres → message global de l'enveloppe), états de chargement, **cache**
(listes réutilisées, invalidées après toute mutation) et rafraîchissement post-mutation.
Les API services reposent sur **fetch** : un wrapper `src/api/client.js` injecte le token
Bearer (localStorage), serialise le JSON et lève des erreurs typées ; un module par domaine
(`auth.js`, `notes.js`, `tags.js`, `relationships.js`, `settings.js`).

---

## 4. Analyse de l'écart

### 4.1 À ajouter

- **Back-end** : `routes/api.php` (+ enregistrement dans `bootstrap/app.php`) ;
  **4 contrôleurs** : `Auth`, `Settings`, `Note` (gère aussi les sous-ressources `/tags`
  et `/relationships`), `Tag` ; **3 services** : `NoteService` (CRUD des notes + liens
  tags/relations), `TagService` (lexique global), `AuthService` (cycle de vie du token,
  vérification, réinitialisation) — les settings sont gérés par `SettingsController` +
  modèle `User` (logique triviale, pas de service dédié) ; Form Requests ;
  API Resources + handler d'exceptions JSON ; **Sanctum**, CORS (`config/cors.php`),
  rate limiting ; migrations `note_tag`, `note_relationships`, index unique `tags.name`
  (+ migration de données).
- **Front-end** (`front/`) : application React (Vite, JSX, router) ; stores Zustand +
  selectors + effets ; API services **fetch** ; pages login, register, notes (+ détail,
  filtre par tag), tags, relations, settings, forgot/reset password, vérification email.
- **Transverses** : tests Pest (API, services) + Vitest/React Testing Library (stores,
  composants) ; collection Postman ; CI frontend (Node 22 : lint, tests, build).

### 4.2 À modifier

- `bootstrap/app.php` : routes API + réponses JSON forcées sous `/api`.
- Modèles Eloquent : `Note.tags()` en `belongsToMany`, `Note.relationships()`,
  `Tag.notes()` ; retrait de `notes.tag_id`.
- `composer.json` : `php: ^8.4` (consigne ; CI déjà en 8.4), retrait de `livewire/flux` + `livewire/volt`.
- `database/seeders/DatabaseSeeder.php` : imports manquants à corriger (`Tag`, `Note`),
  adaptation au schéma M:N.
- CI GitHub Actions : retrait des secrets `FLUX_*`, ajout du job frontend.
- `.env` / `.env.example` (absent du dépôt) : variables API (CORS, Sanctum) ; `APP_KEY`
  à générer. `README.md` : instructions de dev (2 serveurs : Laravel :8000, Vite :5173
  avec proxy `/api`).

### 4.3 À supprimer

- Vues Blade, composants Livewire (`Notes`, `TagForm`) et Volt (auth, settings),
  `VoltServiceProvider` ; Flux UI (remplacé par les composants React).
- `resources/css`, `resources/js`, `vite.config.js`, `package.json` racine (le back-end
  ne sert plus d'assets ; Tailwind v4 est réutilisé dans `front/`).
- Routes web de pages (`routes/web.php`, `routes/auth.php`) et session auth de
  l'interface (remplacée par les tokens Sanctum).

> Toutes les fonctionnalités existantes sont conservées ; les ajouts (édition de notes,
> CRUD tags, filtre, relations) sont des évolutions validées.

---

## 5. Justification de l'approche architecturale

### 5.1 Choix d'architecture

- **Client-driven (React)** : le rendu côté navigateur découple totalement le front du
  back, prépare un client mobile et un éventuel service externe qui consomment la même API.
- **MVC côté back-end** : routes → contrôleurs (sans métier) → services (métier) → modèles
  (données) : chaque couche a un seul rôle, ce qui rend le code testable et lisible.
- **Monorepo `front/`** : un dépôt, une CI, coordination simple entre API et SPA.

### 5.2 State management : Zustand

- Léger, sans boilerplate : adapté à 4 domaines ;
- **Flux unidirectionnel** explicite : actions → store → selectors → UI ;
- Séparation vue / données (les composants n'appellent pas l'API) et stores **testables**
  sans monter de composant (Vitest) ;
- Alternatives écartées : Redux (plus verbeux, sans bénéfice à cette échelle) et MobX
  (réactivité implicite MVVM, flux moins traçable).

### 5.3 SOLID

| Principe                  | Application                                                                                                                            |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **S**ingle Responsibility | Un contrôleur par cas d'usage (4 au total), un service par domaine métier (notes, tags, auth), une Form Request par action d'écriture. |
| **O**pen/Closed           | Nouvelles features = nouveaux contrôleurs/services, sans modifier l'existant.                                                          |
| **L**iskov Substitution   | Un service se remplace par un double de test compatible sans changer le comportement des contrôleurs.                                  |
| **I**nterface Segregation | Services resserrés : chaque consommateur ne dépend que des opérations du domaine qu'il utilise.                                        |
| **D**ependency Inversion  | Services injectés dans les contrôleurs via le conteneur Laravel → mockables en test.                                                   |

> **KISS** : pas de couche repository — les services utilisent directement les modèles
> Eloquent (SQLite). Les sous-ressources (`/notes/{id}/tags`, `/notes/{id}/relationships`)
> sont gérées par le contrôleur parent `NoteController`, et les relations par `NoteService` :
> une relation est un lien entre deux notes dont les règles portent sur les notes (même
> propriétaire, pas d'auto-lien, paire unique) — ce n'est pas un domaine à part. Si les
> relations gagnent en complexité (liens typés, cycles), un `NoteRelationshipService`
> pourra être extrait sans toucher au reste (OCP).

### 5.4 Décisions techniques

- **Laravel 12 conservé** : écosystème (routage, validation, Eloquent, Sanctum, throttle)
  et modèles/seeds réutilisables ; le passage à une autre framework n'apporterait rien ici.
- **fetch** (au choix avec axios selon la consigne) : natif, **zéro dépendance** ; un
  wrapper centralise le token, le JSON et les erreurs typées.
- **SQLite conservé** : zéro config pour la démo ; Eloquent permet la bascule
  MySQL/PostgreSQL en production via `.env` sans changer le code.
- **Tailwind v4 réutilisé dans `front/`** : la consigne n'impose pas de framework CSS ;
  réutiliser Tailwind préserve le design existant à moindre coût.
- **Flux UI retiré** : ses composants Blade/Livewire sont remplacés par les composants
  React ; les secrets CI `FLUX_*` associés disparaissent.

### 5.5 Sécurité

- **Défense en profondeur** : le périmètre est protégé par un **pare-feu / WAF**
  (reverse proxy — ex. Nginx + ModSecurity ou un WAF cloud, solution générique non
  propriétaire) devant l'API ; les middlewares applicatifs (Sanctum, CORS, throttle)
  constituent la seconde couche.
- Validation systématique côté serveur (Form Requests) ; requêtes paramétrées (Eloquent).
- Tokens Sanctum **révocables**, mots de passe hachés ; `forgot-password` à réponse
  identique (anti-enumeration).
- Policies : un utilisateur n'accède qu'à ses propres notes et relations (`403` sinon).
- CORS restreint aux origines autorisées ; **throttle** sur le login (429) et les liens signés.
- HTTPS obligatoire en production ; messages d'erreur sans divulgation sensible.

### 5.7 Conclusion

La refonte fait passer Renote d'un monolithe *server-driven* à une architecture *client-driven* découplée. React, Zustand et Laravel répartissent clairement les responsabilités entre interface, gestion d'état, logique métier et persistance. L'API REST en est la pièce centrale : elle rend les fonctionnalités indépendantes de leur interface et prépare le web comme le mobile, avec une meilleure modularité et maintenabilité.

---

> **Note de réalisation** : les endpoints, services métier et stores présentés décrivent l'architecture cible. Ils doivent être confrontés à l'implémentation réelle avant d'être considérés comme développés.