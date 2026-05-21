# ADR-0006 — CI : GitHub Actions runner self-hosted

## Contexte
Les spécifications du projet imposent l'utilisation de runners GitHub Actions en mode `self-hosted` : *"All GitHub Actions workflows must specify `runs-on: self-hosted`. Using GitHub-hosted runners will not work."*

## Décision
Un workflow unique `ci.yml` composé de deux jobs (`backend`, `frontend`), tous deux exécutés sur `runs-on: self-hosted`, déclenchés sur `push main` et `pull_request`.

## Why
- Conformité aux spécifications imposées
- Un runner self-hosted garantit un environnement identique à la cible de déploiement (mêmes versions de Docker, Python, Node)

## How
Fichier : [.github/workflows/ci.yml](../../.github/workflows/ci.yml)

### Job `backend`
1. Checkout
2. Setup Python 3.12
3. Installation des dépendances (`requirements.txt` + `requirements-dev.txt`)
4. Lint via `ruff check .`
5. Tests via `pytest` (SQLite en mémoire pour l'isolation)

### Job `frontend`
1. Checkout
2. Setup Node 20
3. `npm ci`
4. Lint via `npm run lint` (ESLint)
5. Build complet via `npm run build`

## Couverture des tests automatisés
Les spécifications exigent *"at least two backend API routes and one data normalization function"*. La couverture actuelle :

| Test | Cible | Fichier |
|---|---|---|
| `test_health_returns_ok` | `GET /health` | [backend/tests/test_health.py](../../backend/tests/test_health.py) |
| `test_search_without_auth_returns_401` | `GET /offers/search` | [backend/tests/test_offers.py](../../backend/tests/test_offers.py) |
| `test_detail_without_auth_returns_401` | `GET /offers/detail` | [backend/tests/test_offers.py](../../backend/tests/test_offers.py) |
| `test_normalize_full_offer` | `normalize_offer()` | [backend/tests/test_normalization.py](../../backend/tests/test_normalization.py) |
| `test_normalize_minimal_offer` | edge case payload vide | [backend/tests/test_normalization.py](../../backend/tests/test_normalization.py) |
| `test_normalize_drops_empty_skills` | nettoyage skills | [backend/tests/test_normalization.py](../../backend/tests/test_normalization.py) |
| `test_parse_date` | parsing ISO datetime | [backend/tests/test_normalization.py](../../backend/tests/test_normalization.py) |

## Trade-off
- ➕ Conformité aux spécifications
- ➕ Environnement CI cohérent avec l'environnement de développement
- ➖ Nécessité de maintenir un runner self-hosted actif (sinon CI bloquée)
- ➖ Absence de sandbox éphémère contrairement aux runners GitHub-hosted (état accumulé entre runs)

## Alternative rejetée
**ubuntu-latest (GitHub-hosted runner)** — écarté car explicitement interdit par les spécifications : *"Workflows that do not target self-hosted runners will not be evaluated."*
