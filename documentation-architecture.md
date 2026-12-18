# Renote : Documentation d'architecture

**Projet** : Transformation de l'architecture d'une application existante
**Application** : Renote, application de prise et d'organisation de notes
**Stack cible** : React (JSX) · Zustand · PHP 8.4 · Laravel · API REST · SQLite
**Version** : 1.1

---

## Sommaire

1. [Introduction](#1-introduction)
2. [Architecture de base](#2-architecture-de-base)
3. [Architecture cible](#3-architecture-cible)
   - [3.1 Composants d'architecture](#31-composants-darchitecture)
   - [3.2 Spécifications API REST](#32-spécifications-api-rest)
   - [3.3 Data flow du state management](#33-data-flow-du-state-management)
4. [Analyse de l'écart](#4-analyse-de-lécart)
5. [Justification de l'approche architecturale](#5-justification-de-lapproche-architecturale)

---

## 1. Introduction

### 1.1 Présentation

Renote est une application de prise de notes. Elle permet de :

- créer, visualiser, modifier et supprimer des notes ;
- définir des **relations entre notes** ;
- créer des **tags** et les associer (un ou plusieurs) à une note.

L'application initiale est un **monolithe Laravel** : le rendu est effectué côté serveur (Blade, composants Livewire/Volt), et accès aux données, traitements et affichage sont fortement liés.

### 1.2 Objectifs de la refonte

L'objectif est de faire évoluer Renote pour supporter, en plus du web, des applications mobiles et éventuellement des services externes. La refonte repose sur quatre évolutions :

| # | Évolution | Description |
|---|-----------|-------------|
| 1 | **Server-driven → client-driven** | Le rendu et la navigation passent côté client : React gère l'affichage, le routage et les interactions. |
| 2 | **Découplage front/back** | Deux applications indépendantes, qui communiquent uniquement via une API REST JSON. |
| 3 | **Back-end en MVC + SOLID** | Routes → Contrôleurs (par cas d'usage) → Services (métier) → Modèles Eloquent (données). |
| 4 | **State management côté front** | Zustand : stores, actions, selectors, et couche d'effets pour les appels API, erreurs et cache. |

Une seule API sert ainsi l'interface web, les futures applications mobiles et les services tiers.

---

## 2. Architecture de base

### 2.1 Description

L'application initiale est un monolithe *server-driven* développé avec Laravel :

- Laravel traite les requêtes HTTP et PHP génère les vues HTML (Blade, Livewire/Volt) ;
- les modèles Eloquent accèdent à la base **SQLite** (notes, tags, associations, relations) ;
- front-end et back-end appartiennent à un même projet et sont déployés ensemble ;
- le navigateur reçoit directement des pages HTML générées par le serveur.

### 2.2 Diagramme de composants

```mermaid
flowchart LR
    B["Navigateur"] -- "HTTP : requêtes de pages / actions Livewire<br/>réponse HTML" --> APP

    subgraph APP["Monolithe Laravel (PHP)"]
        direction TB
        R["Routes web"] --> V["Vues Blade + composants Livewire/Volt<br/>(affichage + traitement + accès aux données)"]
        V --> M["Modèles Eloquent"]
    end

    M -- "SQL via PDO" --> DB[("SQLite")]
```

### 2.3 Points faibles constatés

| Point faible | Conséquence |
|--------------|-------------|
| **Couplage front/back** : l'interface dépend du rendu serveur Laravel | Impossible de faire évoluer ou déployer l'un sans l'autre |
| **Responsabilités mélangées** : présentation, traitement des requêtes et logique métier proches voire confondus | Code difficile à tester et à maintenir |
| **Absence d'API indépendante** : les fonctionnalités ne sont pas exposées en REST | Aucune réutilisation possible par un mobile ou un service externe |
| **Évolution vers le mobile difficile** : tout est conçu autour du rendu web serveur | Refonte importante nécessaire pour un second client |
| **Pas de store côté client** : aucun état partagé entre composants | Synchronisation complexe, rechargements de pages fréquents |
| **Authentification par session** (cookie) | Peu adaptée aux clients mobiles et tiers |

---

## 3. Architecture cible

### 3.1 Composants d'architecture

#### 3.1.1 Vue d'ensemble

La cible repose sur deux applications indépendantes :

- un **front-end React (JSX)**, client-driven, organisé autour de composants, d'un store Zustand et d'une couche d'effets/services API ;
- un **back-end Laravel (PHP 8.4)** en MVC enrichi d'une couche de services métier, exposant une **API REST JSON**.

#### 3.1.2 Diagramme de composants

```mermaid
flowchart TB
    subgraph CLIENTS["Clients"]
        WEB["Web : React SPA"]
        MOB["Mobile (futur)"]
        EXT["Services externes (futur)"]
    end

    subgraph FEM["Front-end Mobile"]
        direction TB
        COMP["Divers Composant"]
    end

    subgraph FE["Front-end React"]
        direction TB
        UI["UI Components + Pages (JSX)"]
        ACT["Actions (store)"]
        ST["Zustand Stores<br/>notes · tags · relationships · auth"]
        SEL["Selectors"]
        EFF["Effets : gestion async, erreurs, cache"]
        API_S["API Services (fetch/axios)"]
        UI -- "déclenche" --> ACT
        ACT -- "met à jour" --> ST
        ACT --> EFF
        EFF --> API_S
        ST --> SEL
        SEL -- "données" --> UI
    end

    WEB --- FE
    MOB --- FEM

    subgraph BE["Back-end Laravel (PHP 8.4)"]
        direction TB
        WA["WAAP: Web API and Application Protection"]
        RT["Routes API /api/v1"] --> MW["Middlewares<br/>auth:sanctum · throttle · CORS"]
        MW --> CT["Contrôleurs<br/>(1 par cas d'usage)"]
        CT --> VAL["Form Requests<br/>(validation)"]
        CT --> SRV["Services métier"]
        SRV --> MOD["Modèles Eloquent"]
        CT --> RES["API Resources<br/>enveloppe status/message/data"]
    end

    API_S -- "HTTPS · REST · JSON" --> WA
    FEM -- "HTTPS · REST · JSON" --> WA
    EXT -- "HTTPS · REST · JSON" --> WA
    WA --> RT
    MOD -- "SQL via PDO (Eloquent)" --> DB[("SQLite")]
```

#### 3.1.3 Description des composants

**Front-end**

| Composant | Responsabilité |
|-----------|----------------|
| UI Components | Affichage des pages, formulaires, notes et tags. Aucun appel API direct. |
| Actions | Traduisent les interactions utilisateur en opérations applicatives. |
| Zustand Stores | Source unique de vérité de l'état (données, `loading`, `error`). |
| Selectors | Fournissent aux composants les données dérivées (notes filtrées par tag, etc.). |
| Effets | Opérations asynchrones : appels API, gestion des erreurs, cache, rafraîchissement après mutation. |
| API Services | Seule couche qui construit et envoie les requêtes HTTP. |

**Back-end**

| Composant | Responsabilité |
|-----------|----------------|
| Routes API | Définition des endpoints REST. |
| Middlewares | Authentification (Sanctum), limitation de débit, CORS. |
| Contrôleurs | Reçoivent la requête, délèguent, retournent la réponse JSON. Pas de logique métier. |
| Form Requests | Validation des données entrantes. |
| Services métier | Règles métier et opérations applicatives. |
| Modèles Eloquent | Représentation des entités et accès aux données. |
| API Resources | Formatage cohérent des réponses (`status`, `message`, `data`). |
| Driver PDO | Communication Laravel ↔ SQLite. |

#### 3.1.4 Protocoles et formats

| Communication | Protocole / technologie |
|---------------|-------------------------|
| Navigateur ↔ React | HTML, CSS, JavaScript |
| React ↔ API Laravel | HTTP/HTTPS, REST |
| Échange de données | JSON |
| Laravel ↔ Base de données | SQL via PDO et Eloquent |
| Dépendances | Composer (PHP), npm (JS) |

HTTPS est obligatoire en production.

#### 3.1.5 Modèle de données échangées

```mermaid
erDiagram
    NOTE ||--o{ NOTE_TAG : "est taguée"
    TAG ||--o{ NOTE_TAG : "tague"
    NOTE ||--o{ NOTE_RELATIONSHIP : "source"
    NOTE ||--o{ NOTE_RELATIONSHIP : "cible"

    NOTE {
        int id PK
        string title
        text content
        datetime created_at
        datetime updated_at
    }
    TAG {
        int id PK
        string name "unique"
    }
    NOTE_TAG {
        int note_id FK
        int tag_id FK
    }
    NOTE_RELATIONSHIP {
        int id PK
        int note_id FK
        int related_note_id FK
    }
```

- `Note` ↔ `Tag` : relation **plusieurs-à-plusieurs** via `note_tag`.
- `NoteRelationship` : lien entre deux notes.

Le front ne reçoit que des objets JSON (notes avec leurs `tags`, tags, relations), jamais de modèle brut ni de champ sensible.

#### 3.1.6 Exemple de circulation : création d'une note

1. L'utilisateur remplit le formulaire React.
2. Le composant appelle l'action `createNote`.
3. Zustand passe l'état à `loading`.
4. L'effet appelle le service API.
5. Le service envoie `POST /api/v1/notes`.
6. Le contrôleur valide les données (Form Request).
7. Le service métier applique les règles.
8. Le modèle Eloquent enregistre la note dans SQLite.
9. L'API renvoie une réponse JSON `201`.
10. Zustand met à jour le store, React affiche la nouvelle note.

---

### 3.2 Spécifications API REST

#### 3.2.1 Conventions générales

- **URL de base** : `/api/v1` (versionnée pour permettre des évolutions sans casser les clients existants).
- **En-têtes** : `Accept: application/json` et `Content-Type: application/json`.
- **Authentification** : `Authorization: Bearer <token>` (Laravel Sanctum) sur tous les endpoints sauf `register` et `login`.
- **Méthodes** : `GET` (lire), `POST` (créer), `PUT` (modifier), `DELETE` (supprimer).
- **Suppressions** : elles retournent `200` avec l'enveloppe standard (`data: null`) plutôt que `204`, afin que **toutes** les réponses respectent le même format.

#### 3.2.2 Format standard des réponses

**Succès**

```json
{
  "status": "success",
  "message": "Note récupérée avec succès",
  "data": { "id": 1, "title": "Ma première note", "content": "Contenu de ma note" }
}
```

**Erreur**

```json
{ "status": "error", "message": "Note introuvable", "data": null }
```

**Erreur de validation (422)**

```json
{
  "status": "error",
  "message": "Les données fournies sont invalides",
  "data": { "title": ["Le titre est obligatoire."] }
}
```

#### 3.2.3 Codes HTTP utilisés

| Code | Signification | Utilisation |
|------|---------------|-------------|
| 200 | OK | Lecture, modification, suppression réussies |
| 201 | Created | Ressource créée |
| 401 | Unauthorized | Token absent ou invalide |
| 403 | Forbidden | Ressource appartenant à un autre utilisateur |
| 404 | Not Found | Ressource inexistante |
| 409 | Conflict | Doublon (tag déjà existant, relation déjà existante) |
| 422 | Unprocessable Entity | Erreur de validation |
| 429 | Too Many Requests | Limitation de débit dépassée (login notamment) |
| 500 | Internal Server Error | Erreur serveur |

#### 3.2.4 Authentification

> Le monolithe actuel utilise une authentification par session. Pour servir un mobile et des services externes, elle est remplacée par des tokens.

| Méthode | URL | Description | Codes possibles |
|---------|-----|-------------|-----------------|
| POST | `/api/v1/auth/register` | Créer un compte | 201, 422 |
| POST | `/api/v1/auth/login` | Obtenir un token | 200, 401, 422, 429 |
| POST | `/api/v1/auth/logout` | Révoquer le token courant | 200, 401 |
| GET | `/api/v1/auth/me` | Utilisateur courant | 200, 401 |

**Exemple : `POST /api/v1/auth/login`**

```json
// Requête
{ "email": "ada@mail.com", "password": "S3cret!pass" }
```

```json
// Réponse 200
{
  "status": "success",
  "message": "Connexion réussie",
  "data": { "user": { "id": 1, "name": "Ada", "email": "ada@mail.com" }, "token": "1|a1b2c3..." }
}
```

#### 3.2.5 Notes

| Méthode | URL | Description | Codes possibles |
|---------|-----|-------------|-----------------|
| GET | `/api/v1/notes` | Lister les notes (filtre optionnel `?tag_id=`) | 200, 401 |
| GET | `/api/v1/notes/{id}` | Récupérer une note (avec ses tags) | 200, 401, 403, 404 |
| POST | `/api/v1/notes` | Créer une note | 201, 401, 422 |
| PUT | `/api/v1/notes/{id}` | Modifier une note | 200, 401, 403, 404, 422 |
| DELETE | `/api/v1/notes/{id}` | Supprimer une note | 200, 401, 403, 404 |

**Exemple : `GET /api/v1/notes`**

```json
// Réponse 200
{
  "status": "success",
  "message": "Liste des notes récupérée",
  "data": [
    {
      "id": 1,
      "title": "Architecture MVC",
      "content": "Comprendre le fonctionnement du MVC",
      "tags": [{ "id": 2, "name": "Développement" }],
      "created_at": "2026-12-01T09:00:00Z",
      "updated_at": "2026-12-01T09:00:00Z"
    }
  ]
}
```

**Exemple : `POST /api/v1/notes`**

```json
// Requête
{ "title": "Architecture MVC", "content": "Comprendre le fonctionnement du MVC" }
```

```json
// Réponse 201
{
  "status": "success",
  "message": "Note créée avec succès",
  "data": { "id": 1, "title": "Architecture MVC", "content": "Comprendre le fonctionnement du MVC", "tags": [] }
}
```

**Exemple : erreur `404`**

```json
{ "status": "error", "message": "Note introuvable", "data": null }
```

#### 3.2.6 Tags

| Méthode | URL | Description | Codes possibles |
|---------|-----|-------------|-----------------|
| GET | `/api/v1/tags` | Lister les tags (triés par nom) | 200, 401 |
| GET | `/api/v1/tags/{id}` | Récupérer un tag | 200, 401, 404 |
| POST | `/api/v1/tags` | Créer un tag (nom unique) | 201, 401, 409, 422 |
| PUT | `/api/v1/tags/{id}` | Modifier un tag | 200, 401, 404, 409, 422 |
| DELETE | `/api/v1/tags/{id}` | Supprimer un tag (dissocié de ses notes, les notes sont conservées) | 200, 401, 404 |

**Exemple : `POST /api/v1/tags`**

```json
// Requête
{ "name": "Développement" }
```

```json
// Réponse 201
{ "status": "success", "message": "Tag créé avec succès", "data": { "id": 1, "name": "Développement" } }
```

**Exemple : doublon `409`**

```json
{ "status": "error", "message": "Un tag portant ce nom existe déjà", "data": null }
```

#### 3.2.7 Association tags ↔ notes

| Méthode | URL | Description | Codes possibles |
|---------|-----|-------------|-----------------|
| GET | `/api/v1/notes/{id}/tags` | Tags d'une note | 200, 401, 404 |
| POST | `/api/v1/notes/{id}/tags` | Associer un tag à une note (idempotent) | 200, 401, 404, 422 |
| DELETE | `/api/v1/notes/{id}/tags/{tagId}` | Dissocier un tag d'une note | 200, 401, 404 |

**Exemple : `POST /api/v1/notes/1/tags`**

```json
// Requête
{ "tag_id": 2 }
```

```json
// Réponse 200
{ "status": "success", "message": "Tag associé à la note", "data": { "note_id": 1, "tag_id": 2 } }
```

#### 3.2.8 Relations entre notes

| Méthode | URL | Description | Codes possibles |
|---------|-----|-------------|-----------------|
| GET | `/api/v1/notes/{id}/relationships` | Relations d'une note | 200, 401, 404 |
| POST | `/api/v1/notes/{id}/relationships` | Créer une relation vers une autre note | 201, 401, 404, 409, 422 |
| DELETE | `/api/v1/notes/{id}/relationships/{relationshipId}` | Supprimer une relation | 200, 401, 404 |

Règles : une note ne peut pas être reliée à elle-même (`422`) et une relation déjà existante renvoie `409`.

**Exemple : `POST /api/v1/notes/1/relationships`**

```json
// Requête
{ "related_note_id": 2 }
```

```json
// Réponse 201
{
  "status": "success",
  "message": "Relation créée avec succès",
  "data": { "id": 1, "note_id": 1, "related_note_id": 2 }
}
```

---

### 3.3 Data flow du state management

#### 3.3.1 Pattern

Zustand est utilisé selon un flux unidirectionnel de type **Flux** : *interaction → action → store → selectors → UI*, les effets étant isolés dans une couche dédiée.

#### 3.3.2 Organisation des stores

| Store | Responsabilité |
|-------|----------------|
| `useAuthStore` | Utilisateur courant, token, connexion/déconnexion |
| `useNotesStore` | Notes, filtre par tag, états `loading` / `error` |
| `useTagsStore` | Tags et état associé |
| `useRelationshipsStore` | Relations entre notes |

Chaque store regroupe les données, les états de chargement, les erreurs et les actions correspondantes.

#### 3.3.3 Diagramme du flux

```mermaid
sequenceDiagram
    participant UI as UI Component
    participant A as Action
    participant S as Store Zustand
    participant E as Effet
    participant SV as API Service
    participant API as API Laravel
    participant SEL as Selector

    UI->>A: createNote(payload)
    A->>S: set({ loading: true, error: null })
    A->>E: exécute l'effet
    E->>SV: notesService.create(payload)
    SV->>API: POST /api/v1/notes (Bearer)
    API-->>SV: 201 { status, message, data }
    SV-->>E: données normalisées ou erreur typée
    alt succès
        E->>S: set({ notes: [...notes, note], loading: false })
    else erreur
        E->>S: set({ error: message, loading: false })
    end
    S-->>SEL: nouvel état
    SEL-->>UI: données dérivées, re-rendu
```

#### 3.3.4 Gestion des effets

Les effets prennent en charge :

- les appels à l'API et le traitement des réponses HTTP ;
- la gestion des erreurs : `401` → purge du store `auth` et redirection vers la connexion ; `422` → erreurs affichées par champ ; autres erreurs → message global ;
- les états de chargement ;
- le **cache** : les listes déjà chargées sont réutilisées, puis invalidées après toute mutation ;
- le rafraîchissement des données après modification.

**Exemple : affichage des notes**

1. Le composant appelle `fetchNotes()`.
2. L'action positionne `loading: true`.
3. Le service API effectue `GET /api/v1/notes`.
4. Le serveur renvoie les notes en JSON.
5. Le store met à jour la liste et repasse `loading` à `false`.
6. React se met à jour automatiquement.

En cas d'erreur, le store conserve un message qui permet à l'interface d'informer l'utilisateur.

---

## 4. Analyse de l'écart

### 4.1 Composants à ajouter

| Composant | Rôle |
|-----------|------|
| Application React (Vite) + router | Interface utilisateur et navigation client |
| Composants JSX / pages | Vues : liste des notes, détail, formulaire, tags, relations, connexion |
| Stores Zustand + actions + selectors | État centralisé (`auth`, `notes`, `tags`, `relationships`) |
| API Services (fetch/axios) | Communication avec le back-end |
| Effets asynchrones | Appels API, erreurs, cache |
| Routes `routes/api.php` | Exposition REST des fonctionnalités |
| Contrôleurs API | Un par cas d'usage, retournant du JSON |
| Services métier PHP | `NoteService`, `TagService`, `NoteRelationshipService` |
| Form Requests | Validation des entrées |
| API Resources + handler d'exceptions JSON | Format `status/message/data` homogène |
| Laravel Sanctum, CORS, rate limiting | Authentification par token et sécurité |
| Tests (Pest/PHPUnit, Vitest) | Vérification des endpoints, services et stores |

### 4.2 Composants à modifier

| Composant | Modification |
|-----------|--------------|
| Routes Laravel | Passage de routes de pages à des routes API REST |
| Contrôleurs | Réponses JSON ; logique métier déplacée vers les services |
| Modèles Eloquent | Relations (`tags`, `relatedNotes`), scopes, suppression de toute logique d'affichage |
| Configuration Laravel | CORS, Sanctum, fonctionnement avec un front séparé |
| Base de données | Vérification du schéma : index, contrainte d'unicité sur `tags.name`, unicité des relations, suppression en cascade des pivots |
| Gestion des erreurs | Harmonisation des réponses HTTP et JSON |

### 4.3 Composants à supprimer ou remplacer

| Composant initial | Évolution |
|-------------------|-----------|
| Vues Blade utilisées pour le rendu principal | Remplacées par les composants React |
| Composants Livewire / Volt de l'interface | Remplacés par des composants React |
| Logique de présentation côté serveur | Transférée au front-end |
| Accès directs aux données depuis les vues | Remplacés par des appels à l'API REST |
| Authentification par session pour l'interface | Remplacée par des tokens Sanctum ( Laravel Sanctum) |
| Gestion de l'interface couplée à Laravel | Remplacée par les composants React et le store Zustand |

> Toutes les fonctionnalités métier existantes sont conservées ; seule leur implémentation technique change.

---

## 5. Justification de l'approche architecturale

### 5.1 React

Son modèle à composants rend l'interface modulaire et réutilisable. Le rendu client permet un front indépendant du back-end et prépare l'arrivée d'une application mobile.

### 5.2 Zustand

- **Simplicité et légèreté** : peu de code, pas de boilerplate, adapté à une application de taille modeste (4 domaines).
- **Flux unidirectionnel** (pattern Flux) : actions → store → selectors → UI.
- **Séparation vue / données** : les composants ne manipulent pas directement l'API.
- **Testabilité** : les stores se testent sans composant React.
- Alternatives écartées : Redux, plus verbeux sans bénéfice net à cette échelle ; MobX, dont le modèle réactif implicite (MVVM) est moins explicite pour tracer le flux de données.

### 5.3 Laravel et MVC

Laravel est conservé pour son écosystème (routage, validation, Eloquent, Sanctum, rate limiting) et pour limiter le coût de migration, d'autant que les modèles existants sont réutilisables.

- Les **routes** définissent les points d'entrée.
- Les **contrôleurs** orchestrent la requête.
- Les **services** centralisent le métier.
- Les **modèles** assurent l'accès aux données.

### 5.4 Principes SOLID

| Principe | Application |
|----------|-------------|
| **S**ingle Responsibility | Un contrôleur par cas d'usage, un service par domaine métier, une Form Request par validation. |
| **O**pen/Closed | Ajout de fonctionnalités par de nouveaux services ou contrôleurs, sans modifier l'existant. |
| **L**iskov Substitution | Une implémentation de repository ou de service peut être remplacée par une autre compatible sans changer le comportement attendu. |
| **I**nterface Segregation | Interfaces spécialisées (`NoteRepositoryInterface`, `TagRepositoryInterface`), sans méthodes inutiles. |
| **D**ependency Inversion | Les services dépendent d'abstractions ; l'injection est assurée par le conteneur Laravel, ce qui permet de mocker en test. |

### 5.5 Séparation des responsabilités et modularité

Le front gère l'affichage et les interactions. Le back gère la logique métier, la validation et la persistance. L'API REST est l'interface commune : front, mobile et services externes consomment les mêmes endpoints, sans dupliquer le métier. Chaque partie se déploie, se teste et évolue indépendamment.

### 5.6 Sécurité

- Validation systématique des données côté serveur.
- Protection contre l'injection SQL (Eloquent, requêtes paramétrées).
- Tokens Sanctum révocables, mots de passe hachés.
- Autorisations par Policies : un utilisateur n'accède qu'à ses propres notes, tags et relations (`403` sinon).
- CORS restreint aux origines autorisées, limitation de débit sur la connexion.
- HTTPS obligatoire en production.
- Messages d'erreur sans divulgation d'informations sensibles.
- Échappement du contenu côté React (pas de `dangerouslySetInnerHTML` sans assainissement).

### 5.7 Conclusion

La refonte fait passer Renote d'un monolithe *server-driven* à une architecture *client-driven* découplée. React, Zustand et Laravel répartissent clairement les responsabilités entre interface, gestion d'état, logique métier et persistance. L'API REST en est la pièce centrale : elle rend les fonctionnalités indépendantes de leur interface et prépare le web comme le mobile, avec une meilleure modularité et maintenabilité.

---

> **Note de réalisation** : les endpoints, services métier et stores présentés décrivent l'architecture cible. Ils doivent être confrontés à l'implémentation réelle avant d'être considérés comme développés.
