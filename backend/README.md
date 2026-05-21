# Backend — Job Aggregator API

API REST FastAPI : auth Clerk, BDD PostgreSQL, proxy vers le microservice IA, ingestion WeLoveDevs.

## Stack

- FastAPI 0.115 · SQLAlchemy 2 async · asyncpg · PostgreSQL 16
- Auth : JWT Clerk vérifiés via JWKS (RS256)
- Rate limit : `slowapi` sur les endpoints publics

## Lancement

Hors Docker (dev) :

```bash
pip install -r requirements.txt -r requirements-dev.txt
cp .env.example ../.env   # à la racine du repo, voir le README principal
uvicorn app.main:app --reload --port 8000
```

Via Docker (recommandé) : voir le [README à la racine](../README.md).

Documentation interactive : http://localhost:8000/docs

## Structure

```
app/
├── main.py            # bootstrap FastAPI + lifespan (create tables)
├── config.py          # settings via pydantic-settings
├── db.py              # engine SQLAlchemy async + session factory
├── models.py          # tables users, offers
├── deps.py            # auth Clerk + sync user en BDD + require_admin
├── limiter.py         # config slowapi
├── normalization.py   # WLV raw → schéma normalisé
└── routes/
    ├── offers.py      # /offers/search (proxy IA), /offers/detail (scraping)
    ├── admin.py       # CRUD offres + users + /admin/offers/ingest
    └── chatbot.py     # proxy vers le service chatbot
```

## Tests

```bash
pytest               # 10 tests : health, auth, normalisation, sécurité (SQLi)
ruff check .         # lint
```

## Détails archi

Voir [`docs/adr/`](../docs/adr/) pour les décisions techniques (BDD, auth, sécurité, CI).
