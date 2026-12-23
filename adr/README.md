# ADR — Décisions d'architecture

Ce dossier enregistre les décisions prises lors de la conception de l'API back-end
Renote (décembre 2026), en complément de `documentation-architecture.md`.

Format : MADR allégé — **Contexte / Décision / Conséquences**.

## Index

| #   | Titre                                                                  | Statut   |
| --- | ---------------------------------------------------------------------- | -------- |
| 0001 | Contrôleurs sans sous-dossier `Api/`                                   | Acceptée |
| 0002 | DTO plutôt que API Resources                                           | Acceptée |
| 0003 | Ownership dans les services, sans Policies                             | Acceptée |
| 0004 | Throttling inline dans les routes, `AppServiceProvider` inchangé       | Acceptée |
| 0005 | Validation inline pour les endpoints triviaux                          | Acceptée |
| 0006 | Suppression de `routes/console.php`                                    | Acceptée |
| 0007 | `NoteRelationship` : modèle + DTO, sans factory                        | Acceptée |
| 0008 | Le WAF est hors du repository                                          | Acceptée |
| 0009 | Arborescence cible du back-end                                         | Acceptée |
| 0010 | Arborescence cible du front-end + pattern de state (Zustand)           | Acceptée |

## Report (hors ADR)

- **Collection Postman** (§4.1 de la doc) : reportée à la fin de la phase back-end.