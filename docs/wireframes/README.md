# Wireframes

Maquettes low-fidelity Excalidraw des 4 vues principales. Faites avant le dev pour valider la structure et le flow utilisateur.

## Fichiers

| Vue | Fichier | Décisions UX |
|---|---|---|
| Homepage / recherche | [01-homepage.excalidraw](01-homepage.excalidraw) | Hero invite à la recherche · barre de filtres persistante · sidebar profil sticky · score MATCH visible sur chaque carte · chatbot bas-droite global |
| Page détail offre | [02-job-detail.excalidraw](02-job-detail.excalidraw) | Header sticky avec retour · infos clés en row icônes (lieu/salaire/expérience/remote/contrat/date) · description complète scrapée · CTA "Postuler" fixe |
| Page profil | [03-profile.excalidraw](03-profile.excalidraw) | Tag input pour les skills · suggestions cliquables pour réduire la friction · suppression à 2 étapes |
| Page admin | [04-admin.excalidraw](04-admin.excalidraw) | Sidebar dark (différenciation visuelle) · stats globales en haut · tableau plat des offres avec toggle visibilité |


## User journeys

### Journey 1 — Candidat cherche une offre
1. Landing sur `/` → offres par défaut chargées
2. Connexion via Clerk → ses offres se chargent avec scoring profil
3. Crée son profil (`/profile`) avec ses compétences
4. Retour `/` → les scores MATCH reflètent maintenant son profil
5. Applique filtres (CDI, Full Remote, Senior, salaire min 50 k€)
6. Clique une carte → page détail avec description complète
7. Clique "Postuler" → redirection WeLoveDevs

### Journey 2 — Admin ingère et modère
1. Connecte avec un email ∈ `ADMIN_EMAILS` → rôle admin attribué auto
2. `/admin` → voit "0 offres" en BDD
3. Clique **Re-Ingest_WLV** → ingestion paginée (~5 s pour 200 offres)
4. Stats mises à jour (Total / Cachées / Users / Admins)
5. Toggle la visibilité d'une offre incorrecte (icône œil)
6. Onglet "Users" → promotion d'un utilisateur au rôle admin
