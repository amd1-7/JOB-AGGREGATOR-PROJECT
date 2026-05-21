# Product Documentation

## Cible utilisateur

- **Profil principal** : étudiants Epitech et jeunes développeurs (0 à 3 ans d'expérience) en recherche active de stage, alternance ou premier CDI.
- **Profil secondaire** : développeurs confirmés en veille passive souhaitant comparer le marché sans multiplier les inscriptions.

## Pain points identifiés

1. **Fragmentation** — les offres tech sont dispersées sur LinkedIn, Welcome to the Jungle, WeLoveDevs, Indeed et de nombreuses autres plateformes, contraignant l'utilisateur à multiplier les inscriptions.
2. **Descriptions tronquées** — la majorité des feeds API limitent les descriptions à 300-400 caractères, rendant l'évaluation d'une offre impossible sans rediriger vers le site source.
3. **Matching mot-clé naïf** — la plupart des plateformes effectuent un filtrage sur substring (par exemple « react »). Une offre « Frontend Engineer Vue.js » ne remonterait jamais pour un développeur React, même avec un profil compatible (HTML, CSS, JS, UX).
4. **Absence de feedback de pertinence** — l'utilisateur doit parcourir 100+ offres sans indication de leur adéquation à son profil.
5. **Opacité des salaires** — formats incohérents entre plateformes (annuel/mensuel, brut/net, k€/€, fourchette ou valeur ponctuelle).

## Value proposition

> Une plateforme qui agrège les offres tech, **normalise les données** dans un schéma unique, et **score automatiquement** chaque offre vs le profil de l'utilisateur via un modèle IA sémantique local.

### Différenciation par rapport à l'existant

| Critère | LinkedIn Jobs | WeLoveDevs | Welcome to the Jungle | **Job_Aggregator** |
|---|---|---|---|---|
| Multi-sources | ✓ | ✗ | ✗ | ✓ (extensible) |
| Scoring sémantique | (interne, opaque) | ✗ | ✗ | ✓ (transparent, IA locale) |
| Filtres avancés | ✓ | ✓ | ✓ | ✓ (5 dimensions cumulables) |
| Description complète | ✓ | ✓ (sur leur site) | ✓ | ✓ (scraping JSON-LD) |
| Profil custom local | non | non | non | ✓ (compétences user-driven) |
| Open source / auditable | ✗ | ✗ | ✗ | ✓ |

## Hypothèses produit (data + AI)

### Feature data — filtrage multi-dimensions
- **Hypothèse** : la possibilité de combiner *contrat + télétravail + niveau + lieu + salaire minimum* permet d'arriver 3× plus vite à une short-list pertinente qu'avec une recherche textuelle simple.
- **Métrique de validation** : ratio offres affichées après filtrage / offres totales. Cible : moins de 15 offres sur 100+ pour une recherche typique.

### Feature AI — scoring de pertinence MiniLM
- **Hypothèse** : un score sémantique (cosine similarity sur embeddings titre + compétences) permet à l'utilisateur d'identifier les offres pertinentes **sans lire la description complète**.
- **Métrique de validation** : sur les 50 premières offres triées par score, taux de *true positives* (cohérence ressentie par l'utilisateur). Cible : > 70 %.

## Valeur utilisateur attendue

| Étape utilisateur | Sans la plateforme | Avec la plateforme |
|---|---|---|
| Découvrir des offres | 5 sites à parcourir | 1 page unique |
| Filtrer | À refaire sur chaque site | 1 seule fois, persistant |
| Évaluer la pertinence | Lecture complète de la description | Score MATCH visible sur chaque carte |
| Description complète | Redirection vers le site source | Affichage intégré |
| Profil persistant | À recréer à chaque session | Stocké localement |

## KPIs de succès

| KPI | Cible |
|---|---|
| Temps moyen pour trouver une offre pertinente | < 2 min |
| Nombre d'offres agrégées (WLV) | > 200 actives |
| Latence recherche (côté front, hors first cold-fetch) | < 800 ms |
| Couverture de tests backend | > 4 routes + 1 fonction de normalisation |
| % de descriptions complètes affichables | > 95% (sauf si la page WLV est down) |

## Roadmap (post-soutenance)

- **V2** : ajouter une 2ème source (Indeed via leur API publique)
- **V2** : favoris persistés en BDD + email digest hebdomadaire
- **V3** : OpenAI compatibility layer pour proposer un coaching CV/lettre via le chatbot

---

## Évidence dans le repo

- Code produit principal : [frontend/src/app/page.js](../frontend/src/app/page.js), [backend/app/routes/offers.py](../backend/app/routes/offers.py)
- ADRs justifiant les choix techniques : [docs/adr/](adr/)
- Schéma BDD : [docs/database-schema.md](database-schema.md)
- Audit accessibilité : [docs/accessibility/](accessibility/)
- Wireframes : [docs/wireframes/](wireframes/)
