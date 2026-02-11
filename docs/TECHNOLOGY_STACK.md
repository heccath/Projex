## 📄 TECHNOLOGY_STACK.md

### Vue d'ensemble

Ce document décrit les technologies utilisées pour construire **Projex**, avec un accent sur la scalabilité, l'expérience développeur et l'intégration future d'agents IA.

---

### Frontend

- **Next.js** — Framework React pour le rendu côté serveur et les applications web modernes
- **TypeScript** — Typage fort et meilleure maintenabilité
- **Tailwind CSS** — Stylisation utilitaire pour une interface propre et moderne
- **NextUI / Shadcn UI** — Composants d'interface réutilisables

---

### Backend

- **NestJS** — Framework backend Node.js progressif pour des applications serveur efficaces et scalables
- **TypeScript** — Développement backend typé et sécurisé
- **Couche API** — REST (via les contrôleurs NestJS)

---

### Base de données

- **PostgreSQL** — Base de données relationnelle pour les données de projet structurées
- **Prisma ORM** — Accès à la base de données typé et migrations

---

### Authentification

- **Clerk / Auth.js / Firebase Auth** — Authentification des utilisateurs et gestion des sessions

---

### IA & Automatisation

- **API Claude (Anthropic)** — Modèle de langage utilisé pour la génération de code, l'analyse de documentation et l'automatisation de projets
- **Claude Code** — Agent de développement IA en ligne de commande, utilisable pour générer du code, de l'architecture et des ressources à partir de la documentation projet
- **Méthode BMAD (Breakthrough Method for Agile AI-Driven Development)** — Méthodologie agile intégrée aux projets, transformant Claude Code en équipe de développement complète avec des agents spécialisés (Business Analyst, Product Manager, Architecte, Scrum Master, Développeur, etc.) et un système de document sharding pour une planification et un développement structurés

---

### Infrastructure & DevOps

- **Docker** — Environnements isolés pour les agents IA et les déploiements
- **Git & GitHub** — Contrôle de version, gestion des dépôts et connexion projet-à-dépôt pour le déploiement
- **GitHub Actions** — Pipelines CI/CD

---

### Sécurité & Isolation

- Sandboxing Docker pour l'exécution des agents
- Limites de ressources (CPU, RAM, délais d'expiration)
- Aucun accès direct aux secrets de production

---

### Améliorations futures

- Intégration agent-vers-GitHub PR
- Collaboration multi-agents
- Système de plugins pour frameworks et stacks
- Environnements d'exécution cloud

---

### Principes directeurs

- Expérience orientée développeur
- Documentation claire avant automatisation
- Humain dans la boucle pour les actions IA
- Exécution sécurisée et isolée
