# Schéma de Base de Données

> Base : PostgreSQL 16 · ORM : SQLAlchemy 2.0 async
> Modèles : [backend/app/models.py](../backend/app/models.py)

## Diagramme ER

```
┌─────────────────────────────────┐         ┌─────────────────────────────────┐
│           users                 │         │           offers                │
├─────────────────────────────────┤         ├─────────────────────────────────┤
│ id            int    PK         │         │ id            int    PK         │
│ clerk_id      str(64) UNIQUE IX │         │ wlv_id        str(255) UNIQUE IX│
│ email         str(255) UNIQUE   │         │ title         str(255) NOT NULL │
│ role          str(16)  ='user'  │         │ company       str(255) NOT NULL │
│ created_at    datetime ts       │         │ location      str(255) NULL     │
└─────────────────────────────────┘         │ contract_type str(64)  NULL     │
                                            │ remote        str(64)  NULL     │
                                            │ salary_min    int      NULL     │
                                            │ salary_max    int      NULL     │
                                            │ description   text     NULL     │
                                            │ posted_at     datetime NULL     │
                                            │ skills        JSON     ='[]'    │
                                            │ is_hidden     bool     =false   │
                                            │ created_at    datetime ts       │
                                            │ updated_at    datetime auto     │
                                            └─────────────────────────────────┘
```

> Pas de relation FK directe pour l'instant (V2 : table `favorites(user_id, offer_id)`).

## Table `users`

Sync depuis Clerk au premier appel API d'un utilisateur.

| Colonne | Type | Contrainte | Description |
|---|---|---|---|
| `id` | `int` | PK auto | identifiant interne |
| `clerk_id` | `str(64)` | `UNIQUE`, index | ID Clerk (= JWT `sub`) |
| `email` | `str(255)` | `UNIQUE` | email récupéré via Clerk API |
| `role` | `str(16)` | default `"user"` | `"user"` ou `"admin"` |
| `created_at` | `datetime` | default `now()` | date de création |

**Logique métier** :
- Le rôle `admin` est attribué automatiquement si l'email apparaît dans `ADMIN_EMAILS` (env var) au premier login
- Un admin ne peut pas se rétrograder lui-même : [backend/app/routes/admin.py:107-108](../backend/app/routes/admin.py)

## Table `offers`

Snapshot persistant des offres WeLoveDevs ingérées par l'admin.

| Colonne | Type | Contrainte | Source WLV |
|---|---|---|---|
| `id` | `int` | PK auto | — |
| `wlv_id` | `str(255)` | `UNIQUE`, index | `seoAlias` (ou `id` en fallback) |
| `title` | `str(255)` | NOT NULL | `profession.langContent.en.displayName` |
| `company` | `str(255)` | NOT NULL | `smallCompany.name` |
| `location` | `str(255)` | NULL | `formattedPlaces[0]` |
| `contract_type` | `str(64)` | NULL | `contractTypes[0]` |
| `remote` | `str(64)` | NULL | `details.remotePolicy.frequency` |
| `salary_min` / `salary_max` | `int` | NULL | `details.salary.{min,max}` |
| `description` | `text` | NULL | `descriptionPreview` (400 chars) |
| `posted_at` | `datetime` | NULL | `publishDate` (ISO 8601) |
| `skills` | `JSON` | default `[]` | `skillsList[].name` |
| `is_hidden` | `bool` | default `false` | flag de modération admin |
| `created_at` / `updated_at` | `datetime` | auto | upsert timestamps |

## Choix de design

### Pourquoi pas de table `roles` séparée ?
Sur 2 valeurs possibles (`user`, `admin`), une enum sur la colonne `role` est plus simple à manipuler qu'une jointure FK→roles. Si on monte à 5+ rôles avec permissions granulaires, il faudra refactor.

### Pourquoi stocker `skills` en JSON ?
- WLV retourne une liste de chaînes : `["Python", "React", ...]`
- Pas de besoin de relationnel (on n'interroge pas "tous les utilisateurs avec skill X")
- JSON natif Postgres + indexable au besoin (GIN)
- Évite une table de jointure inutile

### Pourquoi un `wlv_id` séparé de `id` ?
- `id` interne = autoincrement (clé technique stable)
- `wlv_id` = identifiant business (ex: `tech-lead-fullstack-acme`)
- Permet l'upsert idempotent depuis WLV sans confondre nos clés et leurs IDs

## Persistance

Le volume Docker `db-data` (voir [docker-compose.yml:13](../docker-compose.yml)) garantit que les données survivent à `docker compose down`. Pour reset complètement : `docker compose down -v`.

## Migrations

Pas d'Alembic — `Base.metadata.create_all()` est appelé au lifespan de FastAPI ([backend/app/main.py:21-25](../backend/app/main.py)) et crée les tables si elles n'existent pas. Idempotent.

Pour un changement de schéma en dev : `docker compose down -v && docker compose up`. Pour la prod future, ajouter Alembic.
