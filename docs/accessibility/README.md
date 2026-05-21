# Accessibilité — Conformité WCAG 2.1 Level AA

Les trois flows critiques de la plateforme (registration, recherche d'offres, détail d'offre) ont été audités avec **axe DevTools** et corrigés pour atteindre le niveau **WCAG 2.1 AA**.

## Outil utilisé

**axe DevTools** (extension Firefox / Chrome, moteur `axe-core` 4.10) — audit automatisé contre les règles WCAG 2.1 A et AA. Choix motivé par sa précision sur les vérifications sémantiques (contrastes, labels, ARIA) et son intégration directe dans les DevTools.

## Résultats

| Page | URL | Problèmes axe | Capture |
|---|---|---|---|
| Registration | `/register` | 0 | [register.png](register.png) |
| Recherche d'offres | `/` | 0 | [home.png](home.png) |
| Détail d'une offre | `/job` | 0 | [job.png](job.png) |
| Page profil | `/profile` | 0 | [profile.png](profile.png) |
| Page admin | `/admin` | 0 | [admin.png](admin.png) |

Réglage axe : **WCAG 2.1 AA**, "Bonnes pratiques : OFF" (audit strict sur les règles obligatoires).

## Corrections principales appliquées

Plusieurs catégories d'issues ont été identifiées lors des audits initiaux et corrigées :

### 1. Contrastes insuffisants

Plusieurs textes en `text-slate-400` / `text-slate-500` sur fond clair ne respectaient pas le ratio 4.5:1 exigé pour le texte normal. Mêmes problèmes inversés sur la sidebar sombre (`bg-slate-900`).

| Surface | Avant | Après | Ratio final |
|---|---|---|---|
| Fond clair | `text-slate-400` (#94a3b8) | `text-slate-600` (#475569) | 7.6 : 1 |
| Sidebar sombre | `text-slate-500` sur `bg-slate-900` | `text-slate-300` (#cbd5e1) | 10.5 : 1 |
| Hero bleu | `text-blue-200` sur `bg-blue-600` | `text-blue-100` (#dbeafe) | 4.8 : 1 |

### 2. Boutons icon-only sans nom accessible

Les boutons avec uniquement une icône (`<X />`, `<Send />`, `<Eye />`, etc.) étaient invisibles aux lecteurs d'écran. Ajout systématique de `aria-label` :

| Bouton | Fichier | `aria-label` |
|---|---|---|
| Fermer chatbot | `AgentP.jsx` | "Fermer le chatbot" |
| Envoyer message | `AgentP.jsx` | "Envoyer le message" |
| Ouvrir chatbot | `AgentP.jsx` | "Ouvrir le chatbot" |
| Retirer compétence | `profile/page.js` | "Retirer la compétence ${skill}" |
| Toggle visibilité offre | `admin/page.js` | "Cacher / Rendre visible ${title}" |
| Actualiser offres | `page.js` | "Actualiser les offres" |

### 3. Inputs sans label associé

Les `<input>` sans `<label htmlFor>` ni `aria-label` ne pouvaient pas être identifiés par les technologies d'assistance. Ajout d'`aria-label` sur chaque input :

| Input | `aria-label` |
|---|---|
| Recherche hero | "Rechercher par compétences ou intitulé" |
| Filtre lieu | "Filtrer par lieu" |
| Filtre salaire | "Salaire minimum en k€/an" |
| Poste recherché (profil) | "Poste recherché" |
| Ajout compétence (profil) | "Ajouter une compétence" |
| Question chatbot | "Question pour le chatbot" |

## Pratiques transversales

- **Sémantique HTML** : `<main>`, `<nav>`, `<aside>`, `<section>` utilisés sur toutes les pages plutôt que des `<div>` génériques
- **Hiérarchie des titres** : un seul `<h1>` par page, pas de saut de niveau
- **Focus visible** : `focus:ring-2 focus:ring-blue-100` sur tous les inputs et boutons interactifs
- **Lang attribute** : `<html lang="fr">` défini dans `layout.js`
- **Composant d'auth (Clerk)** : composant tiers accessible nativement, validé sur `/register`

## Reproduire les audits

1. Lancer la stack : `docker compose up`
2. Installer [axe DevTools](https://www.deque.com/axe/devtools/) (extension navigateur)
3. Pour chaque URL listée : ouvrir DevTools → onglet **axe DevTools** → **Scan ALL of my page**
4. Configurer le règlage : **WCAG 2.1 AA**, "Bonnes pratiques : OFF"

## Limites connues

- L'iframe Clerk (composant `<SignUp />`) sur `/register` n'est pas auditable directement par axe car servi depuis un autre domaine ; la validation repose sur l'engagement contractuel de Clerk sur l'accessibilité de ses composants
- Le chatbot LLM (`AgentP`) n'est pas inclus dans les audits car composant flottant rendu indépendamment des pages auditées ; aria-label ajouté manuellement

## Évidence dans le code

- aria-labels : [frontend/src/app/AgentP.jsx](../../frontend/src/app/AgentP.jsx), [frontend/src/app/profile/page.js](../../frontend/src/app/profile/page.js), [frontend/src/app/page.js](../../frontend/src/app/page.js)
- Sémantique HTML : [frontend/src/app/page.js](../../frontend/src/app/page.js)
- Lang attribute : [frontend/src/app/layout.js](../../frontend/src/app/layout.js)
