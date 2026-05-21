# Project Management

## Outil utilisé : GitHub Projects

Le board de l'équipe est sur GitHub : **Projects → JobAggregator**.

![Board](project-management-board.png)

## Découpage des rôles

| Membre | Périmètre principal | Évidence (commits) |
|---|---|---|
| Ryan | Backend FastAPI, BDD, intégration Clerk, Docker, CI | `add: postgres + sqlalchemy models`, `add: rôles server-side`, `add: docker-compose stack` |
| AMED | Frontend Next.js, UI/UX, page admin, filtres | `add: filtres contrat/remote homepage`, `add: page admin avec ingest WLV` |
| Membre 3 | Microservice IA, scoring sémantique, microservice chatbot | `fix(ia): cache offres + pagination WLV`, `(ADD): Ajout features complète du chatbot` |

## Méthodologie

- **Cycle court** : pas de sprints rigides ; PRs fréquentes mergées dans `main` après review croisée
- **Branching** : commits directs sur `main` pour les correctifs mineurs, branches feature pour les chantiers conséquents (ex : ajout du chatbot)
- **Communication** : Discord pour le daily, GitHub Issues pour le suivi des bugs

## Timeline & priorités

| Phase | Objectif | Statut |
|---|---|---|
| W1 | Setup repos, choix de stack, ADRs initiaux | ✅ |
| W2 | MVP backend (FastAPI + Clerk) + frontend (page listing) | ✅ |
| W3 | Intégration WLV + microservice IA + scoring | ✅ |
| W4 | BDD Postgres + endpoints admin + Docker complet | ✅ |
| W5 | Filtres avancés + page profil + page détail | ✅ |
| W6 | Chatbot Llama + accessibilité + docs | ✅ |
| W7 | Audit accessibilité + finalisation docs + soutenance prep | 🟡 en cours |

## Tickets représentatifs (extraits du board)

Les tickets ci-dessous sont issus du board GitHub Projects. Liés à des commits Git pour évidence :

- `[done]` **Setup Postgres + modèles users/offers** → commit `bb55dd8`
- `[done]` **Page admin avec ingest WLV** → commit `1e5ebbd`
- `[done]` **Filtres contrat + remote sur la homepage** → commit `ee9443e`
- `[done]` **Endpoint /offers/detail avec scraping JSON-LD WLV** → commit `bafb5e1`
- `[done]` **Cache offres IA + respect rate limit WLV** → commit `b090c96`
- `[done]` **Docker Compose stack 4 services** → commit `0dd7432`
- `[done]` **Page profil utilisateur** → commit `ee9443e`
- `[done]` **Frontend ↔ backend connexion (React Query + axios)** → commit `11f4010`
- `[done]` **Chatbot Llama 3.2 + composant front** → commit `f89606e`
- `[done]` **Audit axe DevTools + correctifs WCAG 2.1 AA**
- `[done]` **Rédaction des ADRs**

## Conventions de commit

Inspirées de Conventional Commits, adaptées au contexte du projet :

- `add: <feature>` — nouvelle fonctionnalité
- `fix: <bug>` — correction
- `fix(scope): ...` — correction scopée (`ia`, `backend`, `frontend`)
- `refactor: ...` — restructuration sans changement de comportement
- `test: ...` — ajout/modif de tests
- `docs: ...` — documentation
- `ci: ...` — pipeline GitHub Actions
- `chore: ...` — config, deps

## Process de PR / review

1. Branch feature : `feature/<short-name>`
2. PR sur `main` avec description courte (what + why)
3. Review d'au moins un autre membre de l'équipe
4. CI doit passer (lint + tests + build)
5. Merge → suppression de la branche

## Métriques projet (au jour de la soutenance)

| Métrique | Valeur |
|---|---|
| Commits totaux sur `main` | ~40 |
| Tests automatisés | 10 |
| Services Docker | 5 (db, ia, chatbot, backend, frontend) |
| Endpoints backend | 9 |
| Pages frontend | 5 (`/`, `/register`, `/profile`, `/job`, `/admin`) |
| ADRs documentés | 7 |
