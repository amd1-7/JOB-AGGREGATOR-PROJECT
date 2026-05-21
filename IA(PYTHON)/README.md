# Microservice IA — Scoring sémantique

Microservice FastAPI qui calcule un **score de pertinence** entre un profil utilisateur (compétences + intitulé recherché) et les offres WeLoveDevs, via le modèle sentence-transformer `all-MiniLM-L6-v2`.

Appelé uniquement depuis le backend principal (réseau Docker interne, jamais exposé publiquement).

## Stack

- FastAPI · sentence-transformers (MiniLM L6 v2, ~87 MB) · spaCy (`fr_core_news_sm`)
- Auth : shared secret en `Bearer` (`IA_SECRET` partagé avec le backend)
- IP allow-list configurable via `ALLOWED_IPS` (`"*"` en Docker)

## Pipeline (endpoint `POST /offres`)

1. **Fetch WLV** — toutes les pages d'offres (`epi-api.welovedevs.com/v1`), pagination respectant le rate limit `1 req/s` (`time.sleep(1)` entre chaque page).
2. **Cache mémoire** — résultat conservé 5 min (`CACHE_TTL`) pour ne pas re-fetcher WLV à chaque requête utilisateur. Voir [Microservice.py](Microservice.py).
3. **Scoring** (`Similarité.ComparerProfils`) — pour chaque offre :
   - Encode l'intitulé du poste et la liste des skills via MiniLM (vecteurs dim 384)
   - Calcule la cosine similarity vs le profil utilisateur sur 2 axes (titre + compétences)
   - Score final = moyenne des deux similarités
4. **Phrase descriptive** (`Similarité.TrouverPhraseDescriptive`) — extrait la phrase la plus représentative de chaque description via lemmatisation spaCy + score Jaccard inter-phrases.

Aucun filtre par seuil n'est appliqué : toutes les offres sont retournées, triées par score décroissant. Le filtrage et le tri sont délégués au frontend.

## Format de réponse

```json
{
  "offre 1": [
    { /* offre brute WLV */ },
    { "score": 0.78 },
    { "description": "Phrase descriptive extraite." }
  ],
  "offre 2": [ ... ]
}
```

## Choix du modèle MiniLM

Voir l'ADR dédié : [`docs/adr/0003-ai-minilm-local.md`](../docs/adr/0003-ai-minilm-local.md).

Résumé : 87 MB sur disque (sous la limite 500 MB du sujet), <5s par offre, multilingue. Modèle copié dans l'image Docker (`Model-Mini/`), aucun téléchargement réseau au démarrage du container.

## Lancement local

```bash
pip install -r requirements.txt
python -m spacy download fr_core_news_sm
python InstallerModel.py   # télécharge MiniLM dans ./Model-Mini si absent
echo "IA_SECRET=changeme" > .env
fastapi run Microservice.py --host 0.0.0.0 --port 8000
```

Via Docker (recommandé) : voir le [README à la racine](../README.md).

## Tests

```bash
PYTHONPATH=. pytest TEST/
```

Couvre la tokenisation/lemmatisation (`test_Token.py`), le scoring Jaccard (`test_TrouverMP.py`) et la classe principale (`test_TrouverJobCorrespondant.py`).

## Monitoring (bonus)

Dossier [`MONITORING/`](MONITORING/) : exporter Prometheus + dashboards Grafana pour suivre CPU/RAM du container IA (utile vu que le modèle charge ~500 MB en RAM).
