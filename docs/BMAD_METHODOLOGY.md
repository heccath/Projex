## 📄 BMAD_METHODOLOGY.md

### Vue d'ensemble

**BMAD** (Breakthrough Method for Agile AI-Driven Development) est une méthodologie agile open source (licence MIT) qui transforme Claude Code en une équipe de développement complète grâce à des agents IA spécialisés, des workflows guidés et un système de documentation structurée.

La méthode BMAD est utilisée à deux niveaux dans Projex :

1. **Pour développer Projex lui-même** — BMAD est la méthodologie adoptée pour finaliser le développement de la plateforme Projex (analyse, architecture, sprints, implémentation).
2. **Pour les projets des utilisateurs** — Chaque projet créé dans Projex pourra activer la méthode BMAD pour orchestrer son propre cycle de développement de bout en bout.

---

### Prérequis techniques

- **Node.js** v20+
- **Claude Code** installé et configuré
- Un dépôt Git initialisé pour le projet

Installation de BMAD :

```bash
npx bmad-method install
```

L'installateur interactif configure les agents, les workflows et la structure de fichiers dans le projet.

---

### Les agents spécialisés

BMAD repose sur des agents IA qui jouent chacun un rôle précis dans le cycle de développement :

| Agent                | Rôle                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------- |
| **Business Analyst** | Découverte produit, analyse des besoins, rédaction du brief produit                     |
| **Product Manager**  | Définition détaillée des exigences (PRD), personas, métriques de succès                 |
| **System Architect** | Conception technique, choix d'architecture, design système                              |
| **Scrum Master**     | Découpage en epics et user stories, planification des sprints, préservation du contexte |
| **Developer**        | Implémentation du code, tests, résolution de bugs                                       |
| **UX Designer**      | Expérience utilisateur, accessibilité, design d'interface                               |
| **QA / Tester**      | Validation qualité, tests automatisés, contrôle des standards                           |
| **Code Reviewer**    | Revue de code, respect des conventions, détection de problèmes                          |

---

### Les 4 phases du cycle de développement

#### Phase 1 — Analyse

**Objectif :** Comprendre le problème et définir le périmètre du projet.

**Commandes :**

- `/workflow-init` — Initialise la structure BMAD dans le projet
- `/workflow-status` — Affiche l'état d'avancement et les recommandations
- `/product-brief` — L'agent Business Analyst produit un brief produit contenant :
  - Définition du problème
  - Analyse du marché
  - Périmètre du MVP
  - Utilisateurs cibles

**Document produit :** `product-brief.md`

---

#### Phase 2 — Planification

**Objectif :** Formaliser les exigences fonctionnelles et non fonctionnelles.

Deux chemins selon la complexité du projet :

| Complexité                  | Commande                      | Résultat                                                   |
| --------------------------- | ----------------------------- | ---------------------------------------------------------- |
| Projet simple (niveau 0-1)  | `/tech-spec` ou `/quick-spec` | Spécifications techniques légères                          |
| Projet complexe (niveau 2+) | `/prd` ou `/create-prd`       | PRD complet avec personas, métriques, exigences détaillées |

**Agent impliqué :** Product Manager

**Documents produits :** `tech-spec.md` ou `prd.md`

---

#### Phase 3 — Conception (Solutioning)

**Objectif :** Concevoir l'architecture technique du système.

**Commandes :**

- `/architecture` ou `/create-architecture` — L'agent Architect génère le design technique :
  - Diagrammes d'architecture
  - Choix technologiques
  - Modèle de données
  - Patterns et conventions
  - Stratégie de déploiement

- `/solutioning-gate-check` — **Point de contrôle qualité obligatoire** : vérifie que l'architecture atteint un seuil de complétude de 90% avant de passer à l'implémentation. Bloque l'avancement si le seuil n'est pas atteint.

**Agent impliqué :** System Architect

**Document produit :** `architecture.md`

---

#### Phase 4 — Implémentation

**Objectif :** Développer le code par sprints itératifs.

**Commandes :**

- `/sprint-planning` — Le Scrum Master initialise un sprint et organise les priorités
- `/create-epics-and-stories` — Découpage en epics et user stories priorisées
- `/create-story` — Crée une user story atomique avec tout le contexte nécessaire (spécifications, contraintes d'architecture, critères d'acceptation)
- `/dev-story` — L'agent Developer implémente la story : code + tests
- `/code-review` — L'agent Code Reviewer valide la qualité du code

**Boucle par story :**

```
/create-story → /dev-story → /code-review → (story suivante)
```

**Agents impliqués :** Scrum Master, Developer, Code Reviewer

**Documents produits :** Fichiers de stories dans le dossier du sprint

---

### Le Document Sharding (principe clé)

Le concept central de BMAD est le **document sharding** : chaque agent produit un document structuré qui devient l'entrée du suivant.

```
Business Analyst  →  product-brief.md
       ↓
Product Manager   →  prd.md
       ↓
System Architect  →  architecture.md
       ↓
Scrum Master      →  epics/ + stories/
       ↓
Developer         →  code + tests
       ↓
Code Reviewer     →  revue validée
```

Ce système élimine la perte de contexte entre les phases. Les spécifications deviennent la **source de vérité**, pas le dernier message dans le chat.

---

### Workflows selon la complexité du projet

#### Projet simple (app de gestion de tâches, landing page, API basique)

```
/product-brief → /tech-spec → /architecture → /dev-story
```

#### Projet complexe (e-commerce, SaaS, plateforme multi-utilisateurs)

```
/product-brief → /prd → /architecture → /solutioning-gate-check
→ /sprint-planning → /create-story → /dev-story → /code-review
```

---

### Structure de fichiers générée par BMAD

```
projet/
├── .claude/
│   └── skills/            # Définitions des agents Claude Code
├── docs/
│   ├── product-brief.md   # Brief produit (Phase 1)
│   ├── prd.md             # Exigences détaillées (Phase 2)
│   └── architecture.md    # Design technique (Phase 3)
├── epics/
│   ├── epic-1.md
│   └── epic-2.md
├── stories/
│   ├── sprint-1/
│   │   ├── story-1.md
│   │   └── story-2.md
│   └── sprint-2/
│       └── ...
└── src/                   # Code généré (Phase 4)
```

---

### Intégration dans Projex

Pour chaque projet créé dans Projex, l'utilisateur pourra :

1. **Activer la méthode BMAD** depuis l'interface du projet
2. **Initialiser BMAD** dans le dépôt GitHub connecté (`npx bmad-method install`)
3. **Suivre la progression** à travers les 4 phases via le tableau de bord Projex
4. **Lancer les commandes BMAD** directement depuis l'interface ou via Claude Code connecté au dépôt
5. **Visualiser les documents produits** (brief, PRD, architecture, stories) dans Projex
6. **Suivre les sprints et stories** avec l'état d'avancement en temps réel

---

### Points de contrôle qualité (Quality Gates)

BMAD intègre des portes de qualité automatiques :

- **Solutioning Gate** — Vérifie la complétude de l'architecture (seuil 90%) avant l'implémentation
- **Code Review Gate** — Validation du code avant merge
- **Story Acceptance** — Vérification des critères d'acceptation par story

Ces gates empêchent de passer à la phase suivante si la qualité n'est pas suffisante.

---

### Commandes BMAD essentielles (résumé)

| Commande                    | Phase          | Description                                 |
| --------------------------- | -------------- | ------------------------------------------- |
| `/workflow-init`            | Setup          | Initialise BMAD dans le projet              |
| `/workflow-status`          | Toutes         | Affiche l'état et les recommandations       |
| `/bmad-help`                | Toutes         | Aide contextuelle adaptative                |
| `/product-brief`            | Analyse        | Crée le brief produit                       |
| `/tech-spec`                | Planification  | Spécifications techniques (projets simples) |
| `/prd`                      | Planification  | PRD complet (projets complexes)             |
| `/architecture`             | Conception     | Design technique du système                 |
| `/solutioning-gate-check`   | Conception     | Contrôle qualité de l'architecture          |
| `/sprint-planning`          | Implémentation | Initialise un sprint                        |
| `/create-epics-and-stories` | Implémentation | Découpage en epics et stories               |
| `/create-story`             | Implémentation | Crée une story détaillée                    |
| `/dev-story`                | Implémentation | Implémente une story (code + tests)         |
| `/code-review`              | Implémentation | Revue de code                               |

---

### Ressources

- Dépôt principal : [github.com/bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD)
- Port Claude Code : [github.com/24601/BMAD-AT-CLAUDE](https://github.com/24601/BMAD-AT-CLAUDE)
- Documentation : [docs.bmad-method.org](https://docs.bmad-method.org)
