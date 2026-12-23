# 0009 — Arborescence cible du back-end

- **Statut** : Acceptée
- **Date** : 2026-12-23

## Contexte

Après la conception de l'API (doc §4.1–4.3, ADR 0001–0008), une référence
unique de l'arborescence cible du back-end est nécessaire pour guider
l'implémentation, le nettoyage et les revues.

## Décision

L'arborescence ci-dessous est l'**état cible** du back-end (état final après les
phases d'implémentation). Elle inclut les fichiers conservés (certains à
modifier) et les fichiers nouveaux ; elle **exclut** les fichiers à supprimer
(liste en bas).

```
.
├── adr/
│   ├── 0001-controleurs-sans-sous-dossier-api.md
│   ├── 0002-dtos-plutot-que-api-resources.md
│   ├── 0003-ownership-dans-les-services-sans-policies.md
│   ├── 0004-throttling-inline-dans-les-routes.md
│   ├── 0005-validation-inline-pour-endpoints-triviaux.md
│   ├── 0006-suppression-de-routes-console.md
│   ├── 0007-note-relationship-modele-dto-sans-factory.md
│   ├── 0008-le-waf-est-hors-du-repository.md
│   ├── 0009-arborescence-cible-du-backend.md
│   └── README.md
├── app/
│   ├── Exceptions/
│   │   ├── BusinessRuleException.php
│   │   ├── DuplicateResourceException.php
│   │   └── Handler.php
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── AuthController.php
│   │   │   ├── Controller.php
│   │   │   ├── NoteController.php
│   │   │   ├── SettingsController.php
│   │   │   └── TagController.php
│   │   ├── Dto/
│   │   │   ├── NoteDto.php
│   │   │   ├── NoteRelationshipDto.php
│   │   │   ├── TagDto.php
│   │   │   └── UserDto.php
│   │   └── Requests/
│   │       ├── Auth/
│   │       │   ├── ForgotPasswordRequest.php
│   │       │   ├── LoginRequest.php
│   │       │   ├── RegisterRequest.php
│   │       │   └── ResetPasswordRequest.php
│   │       ├── Note/
│   │       │   ├── AttachTagRequest.php
│   │       │   ├── StoreNoteRequest.php
│   │       │   ├── StoreRelationshipRequest.php
│   │       │   └── UpdateNoteRequest.php
│   │       ├── Settings/
│   │       │   ├── DeleteAccountRequest.php
│   │       │   ├── UpdatePasswordRequest.php
│   │       │   └── UpdateProfileRequest.php
│   │       └── Tag/
│   │           ├── StoreTagRequest.php
│   │           └── UpdateTagRequest.php
│   ├── Models/
│   │   ├── Note.php
│   │   ├── NoteRelationship.php
│   │   ├── Tag.php
│   │   └── User.php
│   ├── Providers/
│   │   └── AppServiceProvider.php
│   └── Services/
│       ├── AuthService.php
│       ├── NoteService.php
│       └── TagService.php
├── bootstrap/
│   ├── cache/
│   ├── app.php
│   └── providers.php
├── config/
│   ├── app.php
│   ├── auth.php
│   ├── cache.php
│   ├── cors.php
│   ├── database.php
│   ├── filesystems.php
│   ├── logging.php
│   ├── mail.php
│   ├── queue.php
│   ├── services.php
│   └── session.php
├── database/
│   ├── factories/
│   │   ├── NoteFactory.php
│   │   ├── TagFactory.php
│   │   └── UserFactory.php
│   ├── migrations/
│   │   ├── 0001_01_01_000000_create_users_table.php
│   │   ├── 0001_01_01_000001_create_cache_table.php
│   │   ├── 0001_01_01_000002_create_jobs_table.php
│   │   ├── 2025_07_16_195507_create_notes_table.php
│   │   ├── 2025_07_16_195813_create_tags_table.php
│   │   ├── 2026_12_23_000000_create_personal_access_tokens_table.php
│   │   ├── 2026_12_23_000001_create_note_tag_table.php
│   │   ├── 2026_12_23_000002_create_note_relationships_table.php
│   │   ├── 2026_12_23_000003_add_unique_index_tags_name.php
│   │   └── 2026_12_23_000004_migrate_notes_tag_id_into_note_tag.php
│   └── seeders/
│       └── DatabaseSeeder.php
├── front/                                    (phase suivante — SPA React, monorepo)
├── public/
│   ├── .htaccess
│   ├── apple-touch-icon.png
│   ├── favicon.ico
│   ├── favicon.svg
│   ├── index.php
│   └── robots.txt
├── routes/
│   └── api.php
├── storage/                                  (boilerplate Laravel : logs, cache, framework)
├── tests/
│   ├── Feature/
│   │   ├── Api/
│   │   │   ├── Auth/
│   │   │   │   ├── AuthenticationTest.php
│   │   │   │   ├── EmailVerificationTest.php
│   │   │   │   └── PasswordResetTest.php
│   │   │   ├── Notes/
│   │   │   │   ├── NoteCrudTest.php
│   │   │   │   ├── NoteRelationshipsTest.php
│   │   │   │   └── NoteTagsTest.php
│   │   │   ├── Settings/
│   │   │   │   ├── DeleteAccountTest.php
│   │   │   │   ├── PasswordUpdateTest.php
│   │   │   │   └── ProfileUpdateTest.php
│   │   │   └── Tags/
│   │   │       └── TagCrudTest.php
│   │   └── Services/
│   │       ├── AuthServiceTest.php
│   │       ├── NoteServiceTest.php
│   │       └── TagServiceTest.php
│   ├── Pest.php
│   └── TestCase.php
├── .env.example
├── .editorconfig
├── .gitattributes
├── .github/
│   └── workflows/
│       ├── lint.yml
│       └── tests.yml
├── .gitignore
├── README.md
├── artisan
├── composer.json
├── composer.lock
├── documentation-architecture.md
└── phpunit.xml
```

Fichiers locaux (non versionnés) : `.env`, `database/database.sqlite`.

### Fichiers exclus (à supprimer — doc §4.3, ADR 0006)

- `app/Livewire/` (Notes, TagForm, Actions/Logout)
- `app/Http/Controllers/Auth/VerifyEmailController.php`
- `app/Providers/VoltServiceProvider.php` (+ sa registration dans `bootstrap/providers.php`)
- `resources/` (vues Blade, css, js)
- `routes/auth.php`, `routes/web.php`, `routes/console.php`
- `tests/Feature/Auth/`, `tests/Feature/Settings/`, `tests/Feature/DashboardTest.php`,
  `tests/Feature/ExampleTest.php`, `tests/Unit/`
- `package.json`, `package-lock.json`, `vite.config.js`, `.vite/`

## Conséquences

- Référence unique de l'état cible : toute phase d'implémentation ou de
  nettoyage se confronte à cette arborescence.
- Les squelettes des fichiers « nouveaux » existent déjà au dépôt (phase 0),
  avec des docblocks `TODO(phase N)` ; les fichiers « conservés » seront
  adaptés au fil des phases (composer, bootstrap, modèles, migrations, seeder,
  tests).