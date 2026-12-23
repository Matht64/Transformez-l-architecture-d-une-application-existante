# 0010 — Arborescence cible du front-end

- **Statut** : Acceptée
- **Date** : 2026-12-23

## Contexte

L'ADR 0009 fixe l'arborescence cible du back-end ; `front/` n'existe pas encore
(doc §4.1 : « application React (Vite, JSX, router) ; stores Zustand + selectors +
effets ; API services fetch »). Une référence unique de l'arborescence front et du
pattern de state (doc §3.c : Flux unidirectionnel) est nécessaire pour guider
l'implémentation, les tests Vitest et les revues.

## Décision

### Arborescence cible (état final)

```
front/
├── package.json
├── package-lock.json
├── vite.config.js                    # react + @tailwindcss/vite · dev :5173
│                                     # proxy /api → http://localhost:8000 · vitest (jsdom)
├── eslint.config.js                  # ESLint 9 flat + react-hooks
├── index.html                        # racine SPA
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx                      # createRoot + <BrowserRouter> + bootstrap auth (fetchMe si token)
    ├── App.jsx                       # routes publiques (auth) + protégées (<AuthGuard> + <AppLayout>)
    ├── index.css                     # Tailwind v4 + variant dark par classe
    ├── api/                          # seule couche qui envoie les requêtes HTTP (fetch)
    │   ├── client.js                 # wrapper : Bearer token, JSON, enveloppe, ApiError{status,message,fields}
    │   ├── auth.js
    │   ├── notes.js
    │   ├── tags.js
    │   ├── relationships.js
    │   └── settings.js
    ├── store/                        # source unique de vérité (Zustand)
    │   ├── errors.js                 # effet transversal : errorToStateSlice / catchApiError (422/401/autres)
    │   ├── authStore.js              # useAuthStore
    │   ├── notesStore.js             # useNotesStore
    │   ├── tagsStore.js              # useTagsStore
    │   └── relationshipsStore.js     # useRelationshipsStore
    ├── selectors/                    # données dérivées (fonctions pures, sans store ni React)
    │   ├── noteSelectors.js
    │   ├── tagSelectors.js
    │   └── relationshipSelectors.js
    ├── components/
    │   ├── layout/
    │   │   ├── AppLayout.jsx         # nav, thème, utilisateur, déconnexion
    │   │   └── AuthGuard.jsx         # garde des routes protégées (token + user)
    │   ├── shared/
    │   │   ├── Button.jsx
    │   │   ├── ConfirmDialog.jsx
    │   │   ├── EmptyState.jsx
    │   │   ├── ErrorAlert.jsx
    │   │   ├── Input.jsx
    │   │   ├── Select.jsx
    │   │   ├── Spinner.jsx
    │   │   └── TagChip.jsx
    │   ├── notes/
    │   │   ├── NoteCard.jsx
    │   │   ├── NoteForm.jsx
    │   │   ├── RelationshipForm.jsx
    │   │   ├── RelationshipList.jsx
    │   │   └── TagPicker.jsx
    │   └── tags/
    │       └── TagForm.jsx
    ├── pages/
    │   ├── auth/
    │   │   ├── AuthPageShell.jsx
    │   │   ├── EmailVerificationPage.jsx
    │   │   ├── ForgotPasswordPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   └── ResetPasswordPage.jsx
    │   ├── NoteDetailPage.jsx
    │   ├── NotesPage.jsx
    │   ├── SettingsPage.jsx
    │   └── TagsPage.jsx
    ├── hooks/
    │   └── useTheme.js               # clair/sombre/système (localStorage + prefers-color-scheme)
    ├── lib/
    │   ├── fieldErrors.js            # firstFieldMessage(fieldErrors, champ)
    │   └── token.js                  # token Sanctum en localStorage (clé renote_token)
    └── test/
        └── setup.js                  # jest-dom + shim matchMedia (jsdom)
```

Tests **colocated** (Vitest) : `src/api/client.test.js`, un test par store
(`src/store/*Store.test.js`, avec `src/api/*` mocké), un test par fichier de
selectors, `src/components/shared/ConfirmDialog.test.jsx` (React Testing Library).

CI : `.github/workflows/frontend.yml` — Node 22, `npm ci` → `npm run lint` →
`npm test` → `npm run build` (job indépendant de `lint.yml` / `tests.yml`).

### Pattern de state : Flux unidirectionnel (Zustand)

- **4 stores** (`useAuthStore`, `useNotesStore`, `useTagsStore`,
  `useRelationshipsStore`) : source unique de vérité = données + `loading` +
  `error` + `fieldErrors` + actions asynchrones ;
- **les composants n'appellent jamais l'API** : ils déclenchent les actions des
  stores et lisent le state (via les selectors) ;
- **les effets** (orchestration async : appel API, erreurs, cache) sont les
  actions asynchrones des stores ;
- **erreurs centralisées** (`store/errors.js`) : `422` → `fieldErrors` (erreurs
  par champ de l'enveloppe), autres → `error` (message de l'enveloppe),
  `401` → `purgeSession()` du store auth. La **redirection `401` → `/login` est
  faite par `AuthGuard`** (qui observe token/user), pas par le store : le store
  reste sans dépendance routeur/DOM et reste testable sans navigateur ;
- **selectors pures** (`src/selectors/`) : données dérivées. Le filtre par tag
  est appliqué **côté client** (`selectNotesForTag` sur la liste complète) : le
  paramètre `?tag_id=` de l'API reste disponible (mobile, externes) mais n'est
  pas utilisé par le web ;
- **cache** : drapeaux `notesLoaded` / `tagsLoaded` / `relationshipsLoaded` —
  les actions `fetch*` n'appellent l'API que si le cache est périmé ; toute
  mutation réussie invalide le cache et met à jour le state en local ; un
  renommage/suppression de tag invalide aussi le cache des notes ;
- **persistance** : token Sanctum en `localStorage` (clé `renote_token`),
  apparence en `localStorage` (clé `renote_theme`) — le reste est
  ré-échangé via l'API (aucun cache métier hors session) ;
- `src/api/client.js` : wrapper fetch unique, base URL relative `/api/v1`
  (dev : proxy Vite `:5173` → `:8000`), erreurs typées
  `ApiError { status, message, fields }` ;
- le front consomme **tel quel** le contrat des DTO (ADR 0002) : aucune couche
  de mapping.

### Enregistrement (`register`)

Le §3.b de la doc ne fixe pas le corps de la réponse de `POST /auth/register`
(codes 201, 409, 422 seulement). Le front est agnostique : si la réponse
contient un `token` (+ `user`), il s'auto-connecte ; sinon il redirige vers
`/login` avec un bandeau « compte créé ». Le back-end (phase 5) peut choisir
l'un ou l'autre sans modifier le front.

## Conséquences

- Référence unique de l'état cible du front (comme l'ADR 0009 pour le back-end) ;
- le **nettoyage de la racine** (doc §4.3 : `resources/`, `package.json` /
  `vite.config.js` racine, vues Blade/Livewire, `routes/web.php`…) n'est pas
  couplé à l'arrivée de `front/` : il sera effectué dans un pas distinct,
  une fois le front opérationnel et validé ;
- le web n'utilise pas `?tag_id=` (filtre client) ; l'endpoint reste contractuel
  pour les autres clients ;
- les erreurs `401`/`422`/autres sont gérées en un seul endroit
  (`store/errors.js` + `api/client.js`) : aucun composant ne code de
  gestion d'erreur.