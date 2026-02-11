---
stepsCompleted: [1, 2, 3, 4, 5]
inputDocuments:
  - docs/PROJECT_OVERVIEW.md
  - docs/TECHNOLOGY_STACK.md
  - docs/BMAD_METHODOLOGY.md
  - docs/architecture.md
  - docs/cli.md
  - docs/scripts.md
  - docs/contributing.md
date: 2026-02-08
author: Groot
---

# Product Brief: Projex

## Executive Summary

**Projex** est une plateforme web freemium conçue pour les développeurs, project managers et porteurs de projets qui souhaitent transformer leurs idées en projets prêts pour le développement — puis les développer concrètement grâce à l'IA. Là où les solutions existantes comme Notion ou Jira se limitent au suivi de projet (souvent à un coût élevé), Projex couvre l'intégralité du cycle : de l'idéation à la documentation structurée, jusqu'à la génération de code via des agents IA spécialisés basés sur la méthode BMAD.

---

## Core Vision

### Problem Statement

Les project managers et développeurs font face à un processus fragmenté et coûteux pour transformer une idée en projet opérationnel. Les besoins fonctionnels sont mal définis, la documentation est dispersée entre plusieurs outils, et le passage de l'idée à l'exécution est lent et peu structuré. Sans documentation solide, le suivi d'évolution et le développement des fonctionnalités deviennent chaotiques.

### Problem Impact

- Perte de temps significative à recréer des architectures et du boilerplate à chaque projet
- Qualité de développement dégradée par le manque de documentation structurée
- Coûts élevés des solutions existantes (Notion, Jira, Linear) qui ne couvrent que le suivi, pas la structuration
- Friction importante entre les phases d'idéation, de planification et de développement

### Why Existing Solutions Fall Short

Les outils actuels (Notion, Jira, Trello, Linear) gèrent le **suivi** de projet mais ne résolvent pas le problème fondamental : guider la structuration d'une idée en projet développable. Ils n'offrent pas de pont entre la documentation et le code. Leur intégration IA reste superficielle — résumés et suggestions — sans capacité d'agir concrètement sur la documentation pour produire de l'architecture ou du code. De plus, ces solutions sont majoritairement payantes, créant une barrière d'entrée pour les indie hackers, étudiants et petites équipes.

### Proposed Solution

Projex centralise tout le cycle projet dans un espace unique : création de projets, documentation structurée (vision, exigences, specs techniques, stack), et surtout intégration d'agents IA capables de lire cette documentation pour générer l'architecture, le code et les ressources techniques. Grâce à la méthode BMAD intégrée, chaque projet peut être orchestré par des agents spécialisés (Business Analyst, Architecte, Développeur...) qui transforment la documentation en livrables concrets.

### Key Differentiators

- **IA de bout en bout** : Pas seulement de l'assistance — des agents IA qui couvrent la création ET l'aboutissement des projets (documentation → architecture → code)
- **Méthode BMAD intégrée** : Méthodologie agile structurée avec agents spécialisés, unique sur le marché
- **Modèle freemium** : Accessible là où les concurrents imposent des abonnements coûteux
- **Source unique de vérité** : Un seul espace pour l'idée, la documentation, la planification et le développement
- **Timing parfait** : L'émergence d'agents IA comme Claude Code rend aujourd'hui possible ce qui ne l'était pas avant

---

## Target Users

### Primary Users

**Persona 1 — Karim, Project Manager Freelance**

- **Contexte :** 32 ans, PM freelance qui gère simultanément 3 à 5 projets de développement pour différents clients. Utilise actuellement Notion et Jira (abonnements payants).
- **Frustration :** Passe des heures à structurer la documentation projet dans des outils qui ne font que du suivi. Le passage de l'idée au développement est toujours chaotique — les specs sont incomplètes, les devs posent des questions auxquelles la doc ne répond pas.
- **Ce que Projex change :** Un seul espace pour structurer chaque projet, générer la documentation complète, et lancer le développement assisté par IA. Moins de temps en réunions de clarification, plus de temps sur la valeur.
- **Moment "aha!" :** Quand l'IA génère automatiquement l'architecture et le code initial à partir de sa documentation — ce qui prenait des jours se fait en minutes.

**Persona 2 — Amina, Développeuse Full-Stack**

- **Contexte :** 27 ans, développeuse dans une startup. Elle reçoit souvent des briefs incomplets et perd du temps à recréer du boilerplate et à deviner les intentions du PM.
- **Frustration :** Les specs sont dispersées entre Slack, Google Docs et Jira. Elle doit reconstituer le puzzle avant de pouvoir coder. Chaque nouveau projet repart de zéro.
- **Ce que Projex change :** Elle retrouve toute la documentation structurée au même endroit et peut lancer les agents IA pour générer la base de code, l'architecture et les tests. Elle se concentre sur la logique métier, pas le boilerplate.
- **Moment "aha!" :** Quand la méthode BMAD transforme les user stories en code fonctionnel qu'elle n'a plus qu'à affiner.

### Secondary Users

**Profils en lecture/review**

- **Clients / Stakeholders :** Accès en consultation pour suivre l'avancement du projet, relire la documentation produit et valider les orientations.
- **Code Reviewers externes :** Accès au code généré pour effectuer des revues qualité sans avoir besoin d'un compte complet.
- **Accès configurable** selon les besoins du client : lecture seule sur les docs, sur le code, ou les deux.

### User Journey

1. **Découverte :** L'utilisateur explore Projex, découvre la plateforme et ses capacités IA.
2. **Onboarding :** Création de compte (freemium), exploration de l'interface et des fonctionnalités.
3. **Premier projet :** Création d'un projet, documentation de l'idée, exigences fonctionnelles et choix techniques.
4. **Activation IA :** Lancement de la méthode BMAD — les agents IA analysent la documentation et génèrent architecture, code et ressources.
5. **Moment "aha!" :** L'IA produit du code et de la documentation structurée à partir des specs — le projet prend forme concrètement.
6. **Usage quotidien :** Projex devient l'outil de travail principal pour gérer, documenter et développer tous ses projets.

---

## Success Metrics

### User Success Metrics

- **Réduction du temps de structuration** : Les PMs structurent leurs projets significativement plus vite qu'avec les outils actuels (Notion, Jira)
- **Réduction du boilerplate** : Les développeurs passent moins de temps sur le code répétitif grâce à la génération IA
- **Satisfaction sur la qualité du code généré** : Taux de satisfaction utilisateur élevé sur le code produit par les agents IA
- **Adoption quotidienne** : Projex devient l'outil de travail principal, utilisé au quotidien

### Business Objectives

- **Croissance utilisateurs** : Augmentation régulière du nombre d'inscrits (freemium) et de comptes actifs
- **Conversion freemium → payant** : Taux de conversion sain démontrant la valeur perçue des fonctionnalités premium
- **Engagement** : Nombre de projets créés par utilisateur comme indicateur clé de rétention et d'usage réel
- **Positionnement marché** : S'établir comme la référence pour la gestion de projets de développement assistée par IA

### Key Performance Indicators

| KPI                           | Mesure                                               | Objectif                            |
| ----------------------------- | ---------------------------------------------------- | ----------------------------------- |
| Utilisateurs actifs mensuels  | Comptes avec activité dans le mois                   | Croissance mensuelle régulière      |
| Projets créés par utilisateur | Moyenne de projets actifs par compte                 | > 1 projet par utilisateur actif    |
| Taux de satisfaction code IA  | Enquête satisfaction après génération                | Score positif majoritaire           |
| Taux de conversion            | % free → premium                                     | À définir après lancement           |
| Rétention J30                 | % utilisateurs actifs après 30 jours                 | À définir après lancement           |
| Temps de structuration projet | Temps moyen entre création et première génération IA | Réduction vs processus traditionnel |

---

## MVP Scope

### Core Features

**1. Gestion de projets**

- Création et organisation de projets de développement
- Suivi du niveau de maturité (idée → prêt → en cours)
- Tableau de bord pour visualiser l'ensemble des projets

**2. Documentation assistée par IA**

- Documentation structurée pour chaque projet : vision, exigences fonctionnelles, spécifications techniques, choix de stack
- L'IA aide à rédiger, structurer et compléter la documentation à partir des inputs utilisateur
- Templates de documentation prêts à l'emploi

**3. Génération de prompts IA**

- Génération de prompts prêts à l'emploi que l'utilisateur peut utiliser dans Claude Code ou d'autres outils IA pour avancer son projet
- Prompts contextualisés basés sur la documentation du projet

**4. Authentification et gestion des accès**

- Inscription / connexion utilisateur (modèle freemium)
- Gestion des rôles et accès configurables : lecture seule sur les docs et/ou le code pour les profils secondaires (clients, stakeholders, reviewers)

### Out of Scope for MVP

- **Agents IA de développement** : Génération de code via agents BMAD (architecture, code, tests) — reporté en V2
- **Connexion GitHub** : Liaison projet-dépôt et déploiement — reporté en V2
- **Système de plugins** : Support de frameworks et stacks personnalisables — reporté en V2+
- **Collaboration multi-agents** : Orchestration d'agents IA spécialisés — reporté en V2
- **Environnements d'exécution cloud** : Sandboxing Docker pour agents — reporté en V2

### MVP Success Criteria

- Les utilisateurs créent et documentent des projets plus rapidement qu'avec leurs outils actuels
- La documentation générée par l'IA est jugée utile et de qualité par les utilisateurs
- Les prompts IA générés sont effectivement utilisés par les clients pour avancer leurs projets
- Adoption régulière avec plus d'un projet créé par utilisateur actif
- Validation du modèle freemium avec premiers signaux de conversion

### Future Vision

**V2 — Agents IA & intégration code :**

- Intégration de la méthode BMAD complète avec agents spécialisés (Business Analyst, Architecte, Développeur...)
- Génération de code, architecture et tests à partir de la documentation
- Connexion GitHub pour le déploiement et le suivi des repos

**V3+ — Plateforme & écosystème :**

- Système de plugins pour frameworks et stacks
- Environnements d'exécution cloud isolés
- Collaboration multi-agents avancée
- Marketplace de templates et workflows
