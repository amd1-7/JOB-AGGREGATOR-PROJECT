# Job Aggregator

Plateforme d'agrégation d'offres tech avec **scoring de pertinence par IA** et **chatbot assistant**, basée sur l'API WeLoveDevs.


## Stack

| Couche | Tech |
|---|---|
| Frontend | Next.js 16 (App Router) · Tailwind · Clerk (auth) · React Query |
| Backend | FastAPI · SQLAlchemy async · PostgreSQL 16 · slowapi |
| Microservice IA | FastAPI · sentence-transformers (MiniLM, 88 MB) · spaCy |
| Microservice Chatbot (bonus) | FastAPI · llama-cpp-python · Llama 3.2 3B Instruct |
| Source de données | API WeLoveDevs (rate limit 1 req/s) |
| CI | GitHub Actions (self-hosted) |
| Containerisation | Docker Compose (5 services) |

## Lancement local

**Prérequis** : Docker + Docker Compose (le projet ne nécessite rien d'autre côté hôte).

```bash
docker compose up --build
```

Le premier build prend ~5-10 min (téléchargement modèle Llama 3.2 ~2 GB). Les suivants ~30 s grâce au cache Docker.

### Services accessibles

| Service | URL | Exposé ? |
|---|---|---|
| Frontend | http://localhost:3000 | ✓ public |
| Backend API | http://localhost:8000 (Swagger : `/docs`) | ✓ public |
| Postgres | localhost:5432 | ✓ (volume `db-data`) |
| IA microservice | http://ia:8000 | ✗ interne uniquement |
| Chatbot microservice | http://chatbot:8000 | ✗ interne uniquement |

## Architecture

```
                 ┌──────────────┐
                 │   Frontend   │  Next.js + Clerk
                 │  (port 3000) │
                 └──────┬───────┘
                        │ Bearer JWT (Clerk)
                        ▼
                 ┌──────────────┐
                 │   Backend    │  FastAPI · scoring proxy · admin
                 │  (port 8000) │
                 └─┬─────┬──────┬┘
       proxy IA   │     │      │   stockage
                  ▼     ▼      ▼
         ┌────────┐ ┌───────┐ ┌────────┐
         │   IA   │ │CHATBOT│ │   DB   │
         │MiniLM  │ │Llama3 │ │users + │
         └────┬───┘ └───────┘ │offers  │
              │               └────────┘
              ▼
        api.welovedevs.com
```

## Rôles & gestion admin

Les emails listés dans `ADMIN_EMAILS` (`.env`, séparés par virgules) reçoivent le rôle `admin` lors de leur première connexion. L'admin accède à `/admin` pour :

- Voir / cacher des offres
- Déclencher manuellement l'ingestion WLV (bouton "Re-Ingest_WLV")
- Promouvoir / rétrograder d'autres utilisateurs

## Demo flow recommandée

### Flow 1 — Utilisateur cherche une offre
1. http://localhost:3000 → connexion via Clerk
2. Crée un profil avec ses compétences (`/profile`)
3. Applique des filtres (CDI, Full Remote, Senior, salaire min 50 k€)
4. Clique sur une offre → page détail avec description complète
5. Postule sur WeLoveDevs

### Flow 2 — Admin gère le contenu
1. Va sur `/admin`
2. Clique **Re-Ingest_WLV** → ingestion paginée (≈ 5 s pour 200 offres)
3. Cache une offre incorrecte (toggle visibilité)
4. Promeut un autre utilisateur au rôle admin

## Tests

```bash
cd backend
pip install -r requirements.txt -r requirements-dev.txt
pytest
```

10 tests automatisés : `/health`, `/offers/search` (auth), `/offers/detail` (auth), `/admin/*` (auth), injection SQL, validation Pydantic, `normalize_offer()` (4 cas).

## Documentation

| Doc | Sujet |
|---|---|
| [docs/product.md](docs/product.md) | Cible, pain points, value prop, KPIs |
| [docs/database-schema.md](docs/database-schema.md) | Diagramme ER + contraintes |
| [docs/adr/](docs/adr/) | 7 Architecture Decision Records (Why/How/Trade-off) |
| [docs/wireframes/](docs/wireframes/) | Maquettes des 4 vues principales |
| [docs/accessibility/](docs/accessibility/) | Audit axe DevTools + correctifs WCAG 2.1 AA |
| [docs/project-management.md](docs/project-management.md) | Board, timeline, conventions de commit |

## CI

`.github/workflows/ci.yml` — runner `self-hosted`

- Backend : `ruff check` + `pytest`
- Frontend : `eslint` + `next build`

Déclenché sur `push main` et `pull_request`.

## Limitations connues

- Le premier appel après démarrage du container IA peut prendre 2-4 s (cold cache + fetch WLV)
- Le chatbot tourne sur CPU (Llama Q4) → temps de réponse ~3-8 s par question
- Pas de migrations Alembic : un changement de schéma BDD demande `docker compose down -v` en dev
