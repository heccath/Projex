---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - prd.md
  - product-brief-Projex-2026-02-08.md
  - prd-validation-report.md
  - ux-design-specification.md
  - docs/architecture.md
  - docs/TECHNOLOGY_STACK.md
  - docs/PROJECT_OVERVIEW.md
  - docs/cli.md
  - docs/scripts.md
  - docs/contributing.md
workflowType: 'architecture'
lastStep: 8
status: 'complete'
completedAt: '2026-02-08'
project_name: 'Projex'
user_name: 'Groot'
date: '2026-02-08'
---

# Architecture Decision Document

_Ce document se construit collaborativement à travers une découverte étape par étape. Les sections sont ajoutées au fur et à mesure que nous travaillons ensemble sur chaque décision architecturale._

## Analyse du Contexte Projet

### Vue d'ensemble des Exigences

**Exigences Fonctionnelles (35 FRs en 6 catégories) :**

| Catégorie                       | FRs       | Implications architecturales                                                               |
| ------------------------------- | --------- | ------------------------------------------------------------------------------------------ |
| **Gestion de Projets**          | FR1-FR7   | CRUD projets, dashboard, filtrage par tenant, suivi de maturité                            |
| **Génération Documentation IA** | FR8-FR12  | Intégration OpenRouter, streaming SSE, édition section par section, regénération partielle |
| **Génération Prompts IA**       | FR13-FR16 | Pipeline IA contextualisé, système de templates prompts, clipboard API                     |
| **Utilisateurs & Auth**         | FR17-FR21 | OAuth Google + email/password, BYOK, gestion clés chiffrées                                |
| **Équipe & Contrôle d'Accès**   | FR22-FR26 | RBAC 3 rôles, invitation par lien unique, isolation par assignation                        |
| **Configuration IA & Quotas**   | FR27-FR30 | OpenRouter multi-modèle, quota global, monitoring usage                                    |
| **Conformité & Données**        | FR31-FR35 | RGPD (accès, effacement, portabilité), stockage sécurisé clés                              |

**Exigences Non-Fonctionnelles (19 NFRs) :**

| Catégorie         | NFRs     | Décisions architecturales impactées                                                                                    |
| ----------------- | -------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Performance**   | NFR1-4   | Génération < 30s, CRUD < 2s, dashboard < 3s → cache, optimisation requêtes, streaming                                  |
| **Sécurité**      | NFR5-9   | Chiffrement clés API, HTTPS/TLS, expiration sessions, vérification permissions par requête, clé plateforme non-exposée |
| **Scalabilité**   | NFR10-12 | 30 users simultanés (launch) → 200 (12 mois), migration multi-tenant sans interruption                                 |
| **Accessibilité** | NFR13-15 | WCAG 2.1 AA, navigation clavier, hiérarchie sémantique IA                                                              |
| **Intégration**   | NFR16-17 | Gestion erreurs/timeouts OpenRouter, hot-swap modèle IA sans redéploiement                                             |
| **Fiabilité**     | NFR18-19 | 99% disponibilité, retry génération sans perte d'input                                                                 |

### Échelle & Complexité

- **Domaine principal :** Full-stack SaaS B2B avec couche IA générative
- **Niveau de complexité :** Moyen-Haut
- **Composants architecturaux estimés :** ~15-20 modules distincts (auth, projets, IA, equipes, quotas, RGPD, etc.)

**Indicateurs de complexité :**

| Indicateur                   | Évaluation                                                 | Impact                                             |
| ---------------------------- | ---------------------------------------------------------- | -------------------------------------------------- |
| **Features temps réel**      | Streaming IA (SSE), pas de collaboration temps réel au MVP | Architecture SSE côté API, EventSource côté client |
| **Multi-tenancy**            | Isolation logique (MVP) → bases séparées (V2)              | Middleware tenant, schéma conçu pour migration     |
| **Conformité réglementaire** | RGPD (consentement, effacement, portabilité)               | Endpoints dédiés, soft-delete, export data         |
| **Complexité d'intégration** | OpenRouter (gateway multi-modèle) + OAuth                  | Service IA isolé, abstraction provider auth        |
| **Complexité UX**            | 3 layouts hybrides, 9 composants custom, streaming         | State management complexe côté frontend            |
| **Complexité données**       | Projets, sections, prompts, versions, équipes, quotas      | Schéma relationnel riche, indexation tenant_id     |

### Contraintes Techniques & Dépendances

**Stack imposée (brownfield) :**

- Monorepo Turborepo + pnpm workspaces (existant)
- apps/web : Next.js + TypeScript + Tailwind CSS + Shadcn/ui
- apps/api : NestJS + TypeScript + REST
- Base de données : PostgreSQL + Prisma ORM
- Packages partagés : @repo/\* (types, utils, logger, result, cache, config, constants, ui)
- Docker multi-stage, CI/CD GitHub Actions

**Dépendances externes :**

- OpenRouter : Gateway IA multi-fournisseurs (Claude, GPT, Mistral)
- OAuth Google : Provider d'authentification
- Service email : Invitations reviewer, vérification email

**Contraintes identifiées :**

- Auth non finalisée : Le TECHNOLOGY_STACK.md mentionne "Clerk / Auth.js / Firebase Auth" comme options. Décision architecturale à prendre.
- Pas de chiffrement au repos : Compatibilité avec les workflows GitHub mentionnée dans le PRD
- MVP à périmètre strict : Aucun scope creep toléré

### Préoccupations Transversales Identifiées

1. **Isolation multi-tenant** — Chaque requête doit vérifier le tenant_id. Middleware global NestJS + Prisma middleware ou extension. Affecte : tous les modules.

2. **RBAC & Permissions** — Vérification de rôle à chaque endpoint. Guard NestJS + décorateurs custom. Affecte : tous les contrôleurs API.

3. **Gestion des clés IA** — BYOK + clé plateforme. Chiffrement/déchiffrement transparent. Affecte : service IA, settings utilisateur.

4. **Streaming IA** — SSE (Server-Sent Events) pour le streaming de génération. Affecte : service IA, contrôleurs API, composants frontend.

5. **RGPD** — Consentement, accès, effacement, portabilité. Affecte : modèle de données (soft-delete), endpoints dédiés, audit trail minimal.

6. **Accessibilité WCAG 2.1 AA** — Navigation clavier, aria-live pour le streaming, sémantique HTML. Affecte : tous les composants frontend.

7. **Gestion d'erreurs** — Pattern tryCatchAsync + match existant (@repo/result). Erreurs IA avec retry. Affecte : toute la couche API.

8. **Logging & Monitoring** — Logger structuré existant (@repo/logger). Health checks. Affecte : tous les services.

## Évaluation du Starter Template

### Domaine Technologique Principal

Full-stack SaaS B2B monorepo — projet **brownfield** basé sur le monorepo Nexu existant (Turborepo + pnpm workspaces).

### Options de Starter Considérées

#### Option A : Monorepo Nexu existant (Recommandé)

Le monorepo Nexu fournit déjà une fondation complète :

- Structure apps/web + apps/api + packages/\*
- Configuration Turborepo avec tasks build, dev, lint, test, typecheck
- Docker multi-stage builds par app
- CI/CD GitHub Actions (lint → test → build → deploy)
- 8 packages partagés (@repo/cache, config, constants, logger, result, types, utils, ui)
- pnpm workspaces avec hoisting

**Verdict :** Utiliser le monorepo existant et le mettre à jour vers les versions actuelles.

#### Option B : create-turbo@latest (Rejeté)

Créerait un nouveau monorepo from scratch. Redondant avec l'existant qui est déjà plus avancé (packages partagés, Docker, CI/CD).

#### Option C : T3 Stack / create-t3-app (Rejeté)

Mono-app, pas adapté au monorepo existant. N'inclut pas NestJS comme backend.

### Starter Sélectionné : Monorepo Nexu existant (mis à jour)

**Raison de la sélection :**
Le monorepo Nexu existant est plus avancé que n'importe quel starter template standard. Il inclut déjà les packages partagés, Docker, CI/CD, et les conventions de code que Projex utilisera. La stratégie est de mettre à jour les dépendances et d'ajouter les éléments manquants.

**Commande d'initialisation :**

```bash
# Pas de commande create — le monorepo existe déjà
# Mise à jour des dépendances vers les versions actuelles :
pnpm update --latest
```

### Décisions Architecturales Fournies par le Starter

**Langage & Runtime :**

- TypeScript strict mode (via @repo/typescript-config)
- Node.js 20 LTS (Docker base image)
- Configs : base.json, node.json, react.json

**Styling :**

- Tailwind CSS (existant)
- Shadcn/ui avec package radix-ui unifié (à mettre à jour)
- Composants dans packages/ui

**Build Tooling :**

- Turborepo 2.8.x (cache incrémental, parallel builds, remote cache)
- tsup pour les packages partagés
- Turbopack pour Next.js dev

**Testing :**

- Framework non configuré — à décider (Vitest recommandé)

**Organisation du Code :**

- apps/ pour les applications (web, api)
- packages/ pour les librairies partagées (@repo/\*)
- services/ pour Docker externes (PostgreSQL, Redis, etc.)
- Convention : @repo/<name> pour les packages

**Expérience de Développement :**

- Hot reload via Turborepo persistent tasks
- Docker profiles pour les services (database, monitoring, etc.)
- Scripts pnpm standardisés

### Mises à Jour Requises

| Composant | Version actuelle (estimée) | Version cible                | Action                          |
| --------- | -------------------------- | ---------------------------- | ------------------------------- |
| Next.js   | 14-15                      | **16.1**                     | Mise à jour majeure             |
| NestJS    | 10.x                       | **11.1**                     | Mise à jour majeure             |
| Prisma    | 5-6.x                      | **7.2**                      | Mise à jour majeure (Rust-free) |
| Turborepo | 1.x-2.x                    | **2.8**                      | Mise à jour                     |
| Shadcn/ui | —                          | **Latest (radix-ui unifié)** | Init + composants               |
| Node.js   | 20                         | **20 LTS** (conserver)       | Pas de changement               |

### Ajouts Requis

| Composant            | Choix                       | Raison                                                                  |
| -------------------- | --------------------------- | ----------------------------------------------------------------------- |
| **Authentification** | Auth.js v5 + Prisma adapter | Contrôle total, RGPD-compatible, gratuit, flows custom (reviewer light) |
| **Testing**          | Vitest + Testing Library    | Rapide, compatible TypeScript, écosystème Vite                          |
| **Validation**       | Zod                         | Validation runtime type-safe, intégration Prisma/NestJS                 |
| **Framer Motion**    | Dernière version            | Animations UX (streaming, transitions, feedback)                        |
| **OpenRouter SDK**   | openrouter-ai               | Client API pour la couche IA                                            |

**Note :** L'initialisation du projet et la mise à jour des dépendances devrait être la première story d'implémentation.

## Décisions Architecturales Core

### Analyse de Priorité des Décisions

**Décisions Critiques (Bloquent l'implémentation) :**

- Multi-tenancy : Prisma client extensions avec tenant_id
- Authentification : Auth.js v5 + JWT + Prisma adapter
- RBAC : Guards NestJS + décorateurs custom
- Streaming IA : SSE via NestJS + EventSource client
- Chiffrement BYOK : AES-256-GCM

**Décisions Importantes (Façonnent l'architecture) :**

- State management : TanStack Query + Zustand
- API design : REST + Swagger + format d'erreur standardisé
- Hosting : Vercel (web) + Railway (api + DB)
- Email : Resend

**Décisions Différées (Post-MVP) :**

- Redis cache (V2 — quand scaling horizontal nécessaire)
- Bases de données séparées par tenant (V2)
- WebSocket pour collaboration temps réel (V3)

### Architecture des Données

**Modélisation multi-tenant — Prisma Client Extensions :**

- Décision : Prisma client extensions (pas middleware)
- Version : Prisma 7.2
- Raison : Type-safe, composable, intégré nativement dans Prisma 7.x. Chaque extension encapsule la logique tenant sans polluer les requêtes métier.
- Affecte : Tous les modules, schéma Prisma, services NestJS

**Stratégie de cache — @repo/cache (in-memory TTL) au MVP :**

- Décision : Utiliser le package @repo/cache existant
- Raison : Suffisant pour 30 users simultanés. Pas de dépendance externe. Migration vers Redis prévue en V2 (service Docker déjà pré-configuré).
- Affecte : Services API, dashboard, requêtes fréquentes

**Sessions — JWT stateless :**

- Décision : JWT (défaut Auth.js v5) + refresh token en DB
- Raison : Performant (pas de lookup DB par requête), scalable. Refresh token en DB permet la révocation.
- Affecte : Auth module, middleware, frontend

**Migrations — Prisma Migrate :**

- Décision : Prisma Migrate (outil natif)
- Raison : Intégré, type-safe, versionné. Schéma conçu dès le MVP pour faciliter la migration vers bases séparées en V2 (tenant_id sur chaque table, indexes composites).
- Affecte : CI/CD pipeline, déploiement

### Authentification & Sécurité

**Auth.js v5 — Configuration :**

- Providers : Google OAuth + Credentials (email/password)
- Session strategy : JWT
- Adapter : @auth/prisma-adapter
- Flow standard : inscription → vérification email → connexion
- Flow reviewer : lien invitation (token unique) → page preview → création compte light (rôle Reviewer auto-assigné)
- Affecte : apps/web (middleware, pages auth), apps/api (validation JWT)

**RBAC NestJS :**

- Guard global `RolesGuard` avec décorateur `@Roles(Role.ADMIN, Role.PM)`
- Enum partagé `@repo/types` : `Role.ADMIN | Role.PM | Role.REVIEWER`
- Décorateur `@Public()` pour les routes sans auth (invitation preview, health check)
- Middleware chaîné : Auth → Tenant → Roles (dans cet ordre)
- Affecte : Tous les contrôleurs API

**Chiffrement clés API (BYOK) :**

- Algorithme : AES-256-GCM
- Clé de chiffrement : variable d'environnement `ENCRYPTION_KEY`
- Clé plateforme : variable d'environnement `PLATFORM_API_KEY`, jamais transmise au client
- Les clés utilisateur sont chiffrées avant stockage, déchiffrées uniquement côté serveur au moment de l'appel OpenRouter
- Affecte : Service IA, settings utilisateur, modèle User en DB

**Expiration de session :**

- JWT access token : 15 minutes
- Refresh token : 7 jours (stocké en DB, révocable)
- Inactivité : configurable par environnement

### API & Patterns de Communication

**API Design — REST + Conventions NestJS :**

- Versionning : prefix `/api/v1/`
- DTOs : Zod schemas partagés entre frontend et backend (via @repo/types)
- Validation : `ZodValidationPipe` custom dans NestJS
- Documentation : @nestjs/swagger auto-généré depuis les DTOs
- Affecte : Tous les endpoints

**Format d'erreur standardisé :**

```json
{
  "statusCode": 400,
  "error": "VALIDATION_ERROR",
  "message": "Description lisible par l'utilisateur",
  "details": [{ "field": "email", "message": "Format invalide" }]
}
```

- Basé sur @repo/result (tryCatchAsync + match)
- Exception filter global NestJS pour la cohérence
- Codes d'erreur métier : enum dans @repo/constants

**Rate limiting :**

- @nestjs/throttler : rate limiting par IP + par user authentifié
- Endpoints IA : limites spécifiques liées aux quotas utilisateur (quota global MVP)
- Affecte : Middleware global, endpoints IA

**Streaming IA — SSE :**

- NestJS : `@Sse()` decorator + Observable
- Format événement : `data: { "section": "vision", "content": "...", "status": "streaming|complete|error" }\n\n`
- Client : `EventSource` API native + hook React custom `useStreamingGeneration()`
- Timeout : 60s max par génération
- Retry : côté client, 3 tentatives avec backoff exponentiel
- Affecte : Service IA, contrôleurs génération, composants StreamingText/DocumentSection

### Architecture Frontend

**State Management :**

- **TanStack Query v5** : Data fetching, cache, mutations, optimistic UI. Source de vérité pour les données serveur (projets, documentation, prompts).
- **Zustand** : State UI local uniquement — sidebar open/close, mode guidé/libre, streaming state, filtres dashboard. Store minimal, pas de persistence.
- Raison : Séparation claire server state (TanStack) vs UI state (Zustand). Pas de boilerplate Redux.
- Affecte : Tous les composants frontend

**Routing — Next.js 16 App Router :**

- Server Components par défaut
- Route groups :
  - `(auth)/login, /register, /verify` — layout auth minimal
  - `(app)/dashboard, /project/[id], /project/[id]/create, /settings` — layout avec sidebar Linear
  - `(review)/project/[id]/share/[token]` — layout reviewer sans sidebar
- Middleware Next.js pour la protection des routes et la redirection auth
- Affecte : Structure du projet apps/web

**Data Fetching :**

- Server Components : chargement initial (dashboard list, project data)
- TanStack Query : mutations (create, update, delete), cache client, revalidation
- EventSource : streaming IA (génération documentation, prompts)
- Optimistic UI : éditions inline (sauvegarde immédiate côté client, rollback si erreur)
- Affecte : Tous les composants data-driven

**Forms :**

- React Hook Form + @hookform/resolvers/zod
- Schemas Zod partagés avec le backend (via @repo/types)
- Validation onBlur (pas onSubmit) conformément aux UX patterns
- Affecte : Auth forms, input projet, invitation, settings

### Infrastructure & Déploiement

**Hosting MVP :**

- **Vercel** : apps/web (Next.js) — déploiement optimisé, preview deploys, edge middleware
- **Railway** : apps/api (NestJS container Docker) + PostgreSQL managé
- Raison : Simple, abordable, scalable. Vercel est optimal pour Next.js. Railway supporte Docker nativement.
- Affecte : CI/CD, configuration environnement, DNS

**Email — Resend :**

- Service : Resend (API email moderne)
- Usage : invitations reviewer, vérification email, notifications
- Free tier : 100 emails/jour (suffisant MVP)
- SDK : @resend/node
- Affecte : Service email NestJS, templates email

**Monitoring :**

- @repo/logger : logs structurés JSON (existant)
- Health checks : `/health` et `/ready` sur apps/api
- Vercel Analytics : métriques frontend (Core Web Vitals)
- Prometheus + Grafana : monitoring dev/staging (services/ Docker pré-configuré)
- Affecte : Tous les services

**Environnements :**

- 3 environnements : development (dev) → staging (rec) → production (main)
- Variables d'env : `.env.local` (local, non commité) + plateforme hosting
- Convention existante respectée : `.env.example` commité comme référence
- Affecte : CI/CD pipeline, configuration apps

### Analyse d'Impact des Décisions

**Séquence d'implémentation :**

1. Mise à jour monorepo (dépendances, Node.js, configs)
2. Schéma Prisma (modèles, tenant_id, migrations)
3. Auth.js v5 + RBAC (guards, middleware, pages auth)
4. API core (CRUD projets, équipes, invitations)
5. Service IA (OpenRouter, streaming SSE, BYOK)
6. Frontend core (dashboard, split view, document-first)
7. Génération documentation + prompts
8. Conformité RGPD (endpoints dédiés)

**Dépendances inter-composants :**

- Auth → Tenant middleware → RBAC (chaîne de sécurité)
- Prisma schema → tous les services API
- @repo/types (Zod schemas) → validation API + frontend forms
- Service IA → streaming SSE → composants frontend (StreamingText, DocumentSection)
- TanStack Query → tous les composants data-driven

## Patterns d'Implémentation & Règles de Cohérence

### Points de Conflit Potentiels Identifiés

**28 zones** où des agents IA pourraient faire des choix différents, organisées en 5 catégories.

### Patterns de Nommage

**Nommage Base de Données (Prisma) :**

| Élément         | Convention                               | Exemple                                  |
| --------------- | ---------------------------------------- | ---------------------------------------- |
| Tables          | PascalCase singulier (convention Prisma) | `User`, `Project`, `DocumentSection`     |
| Colonnes        | camelCase                                | `firstName`, `tenantId`, `createdAt`     |
| Clés étrangères | `<relation>Id` en camelCase              | `userId`, `projectId`, `teamId`          |
| Index           | `idx_<table>_<columns>`                  | `idx_project_tenantId`, `idx_user_email` |
| Enums           | PascalCase                               | `Role`, `ProjectStatus`, `SectionStatus` |
| Valeurs d'enum  | UPPER_SNAKE_CASE                         | `ADMIN`, `IN_PROGRESS`, `GENERATING`     |

**Nommage API :**

| Élément             | Convention          | Exemple                                         |
| ------------------- | ------------------- | ----------------------------------------------- |
| Endpoints           | Pluriel, kebab-case | `/api/v1/projects`, `/api/v1/document-sections` |
| Paramètres de route | camelCase           | `/api/v1/projects/:projectId`                   |
| Query params        | camelCase           | `?sortBy=createdAt&status=active`               |
| Headers custom      | `X-Projex-*`        | `X-Projex-Tenant-Id`                            |
| Corps JSON          | camelCase           | `{ "projectName": "...", "tenantId": "..." }`   |

**Nommage Code :**

| Élément                 | Convention                  | Exemple                                         |
| ----------------------- | --------------------------- | ----------------------------------------------- |
| Fichiers composants     | kebab-case.tsx              | `project-row.tsx`, `streaming-text.tsx`         |
| Fichiers modules NestJS | kebab-case                  | `project.module.ts`, `ai-generation.service.ts` |
| Composants React        | PascalCase                  | `ProjectRow`, `StreamingText`                   |
| Fonctions/variables     | camelCase                   | `getUserProjects()`, `isGenerating`             |
| Constantes              | UPPER_SNAKE_CASE            | `MAX_SECTIONS`, `DEFAULT_AI_MODEL`              |
| Types/Interfaces        | PascalCase, pas de prefix I | `User`, `ProjectWithSections` (pas `IUser`)     |
| Hooks React             | `use` prefix camelCase      | `useStreamingGeneration`, `useProjectList`      |
| Zod schemas             | camelCase + Schema suffix   | `createProjectSchema`, `updateSectionSchema`    |

### Patterns de Structure

**Organisation par feature (co-location) :**

```
apps/api/src/
├── modules/
│   ├── auth/
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.guard.ts
│   │   ├── dto/
│   │   │   ├── login.dto.ts
│   │   │   └── register.dto.ts
│   │   └── __tests__/
│   │       ├── auth.controller.spec.ts
│   │       └── auth.service.spec.ts
│   ├── project/
│   ├── ai-generation/
│   ├── team/
│   └── user/
├── common/
│   ├── guards/
│   ├── decorators/
│   ├── pipes/
│   ├── filters/
│   ├── interceptors/
│   └── middleware/
├── config/
└── main.ts
```

```
apps/web/src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── layout.tsx
│   ├── (app)/
│   │   ├── dashboard/page.tsx
│   │   ├── project/[id]/
│   │   │   ├── page.tsx
│   │   │   ├── create/page.tsx
│   │   │   └── prompts/page.tsx
│   │   ├── settings/page.tsx
│   │   └── layout.tsx
│   ├── (review)/
│   │   └── project/[id]/share/[token]/page.tsx
│   └── layout.tsx
├── components/
│   ├── ui/
│   └── features/
│       ├── dashboard/
│       ├── project/
│       ├── generation/
│       └── auth/
├── hooks/
├── lib/
└── styles/
```

**Tests co-localisés :**

- Backend : `__tests__/` dans chaque module NestJS, nommage `<nom>.spec.ts`
- Frontend : `*.test.tsx` co-localisé avec le composant

### Patterns de Format

**Réponse API Success :**

```json
{
  "data": { "..." },
  "meta": {
    "total": 42,
    "page": 1,
    "limit": 20
  }
}
```

- Toujours envelopper dans `{ data }` pour les réponses avec données
- `meta` uniquement pour les listes paginées

**Réponse API Error :**

```json
{
  "statusCode": 422,
  "error": "VALIDATION_ERROR",
  "message": "Le nom du projet est requis",
  "details": [{ "field": "name", "message": "Le champ est requis" }]
}
```

- Codes d'erreur métier : enum `ErrorCode` dans `@repo/constants`
- `message` : lisible par l'utilisateur
- `details` : optionnel, pour la validation

**Formats de données :**

| Type       | Format                  | Exemple                                  |
| ---------- | ----------------------- | ---------------------------------------- |
| Dates JSON | ISO 8601 string         | `"2026-02-08T14:30:00.000Z"`             |
| IDs        | UUID v4 (string)        | `"550e8400-e29b-41d4-a716-446655440000"` |
| Booleans   | true/false natifs       | `{ "isActive": true }`                   |
| Null       | null explicite          | `{ "deletedAt": null }`                  |
| Enums      | UPPER_SNAKE_CASE string | `{ "status": "IN_PROGRESS" }`            |

### Patterns de Communication

**Événements NestJS (EventEmitter2) :**

| Convention      | Format                           | Exemple                                      |
| --------------- | -------------------------------- | -------------------------------------------- |
| Nom d'événement | `<domain>.<action>` dot-notation | `project.created`, `section.regenerated`     |
| Payload         | DTO typé avec timestamp          | `{ projectId, tenantId, userId, timestamp }` |
| Handler         | `@OnEvent('project.created')`    | Dans le module consommateur                  |

**State Management Frontend :**

| Aspect       | Pattern                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------ |
| Server state | TanStack Query uniquement. Query keys : `['projects', tenantId]`, `['project', projectId]` |
| UI state     | Zustand store unique `useUIStore` : `{ sidebarOpen, inputMode, streamingState }`           |
| Mutations    | TanStack `useMutation` + `onSuccess` pour invalidation cache                               |
| Optimistic   | `onMutate` avec rollback `onError` pour les éditions inline                                |

**Query Keys Convention :**

```typescript
['projects'][('projects', { status: 'active' })][('project', projectId)][ // liste tous projets // filtré // un projet
  ('project', projectId, 'sections')
][('project', projectId, 'prompts')]; // sections d'un projet // prompts d'un projet
```

### Patterns de Process

**Gestion d'erreurs :**

| Couche             | Pattern                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| **API Service**    | `tryCatchAsync()` + `match()` (via @repo/result). Chaque service retourne `Result<T, Error>`    |
| **API Controller** | Le controller `match()` le résultat et retourne le bon HTTP status                              |
| **API Global**     | `GlobalExceptionFilter` attrape les erreurs non gérées → format standardisé                     |
| **Frontend**       | TanStack Query `onError` pour les erreurs réseau. Error boundaries React pour les crashes UI    |
| **Streaming**      | Retry côté client (3 tentatives, backoff exponentiel). Message "Hmm, réessayons" + bouton retry |

**Loading States :**

| Contexte      | Pattern Frontend                                          |
| ------------- | --------------------------------------------------------- |
| Navigation    | Skeleton layout (via `loading.tsx` Next.js)               |
| Data fetching | TanStack Query `isLoading` → Skeleton composant           |
| Mutations     | Optimistic UI (mise à jour immédiate, rollback si erreur) |
| Streaming IA  | StreamingText composant + ProgressBadges                  |
| Actions       | Bouton disabled + spinner inline pendant la soumission    |

**Validation :**

| Couche         | Outil                    | Timing                |
| -------------- | ------------------------ | --------------------- |
| Frontend forms | React Hook Form + Zod    | onBlur (pas onSubmit) |
| API input      | ZodValidationPipe NestJS | Avant le controller   |
| API business   | Service layer validation | Dans le service       |
| DB constraints | Prisma schema            | Au moment du write    |

### Directives d'Application

**Tous les agents IA DOIVENT :**

1. Utiliser les conventions de nommage ci-dessus sans exception
2. Placer les tests co-localisés dans `__tests__/` (backend) ou en `.test.tsx` (frontend)
3. Envelopper les réponses API dans `{ data }` et les erreurs dans le format standardisé
4. Utiliser `tryCatchAsync` + `match` pour toute opération async côté API
5. Ajouter `tenantId` à toute nouvelle table Prisma (sauf User et Tenant)
6. Utiliser TanStack Query pour le data fetching (jamais `fetch` direct dans les composants)
7. Valider les inputs avec Zod (schéma partagé dans @repo/types)
8. Respecter la hiérarchie de boutons (1 primary par écran, violet = IA uniquement)
9. Implémenter `aria-live` pour tout contenu dynamique/streaming

**Anti-Patterns à éviter :**

| Anti-Pattern                            | Pattern correct                                   |
| --------------------------------------- | ------------------------------------------------- |
| `fetch()` direct dans un composant      | `useQuery()` / `useMutation()` de TanStack        |
| `try/catch` brut dans un service NestJS | `tryCatchAsync()` + `match()` de @repo/result     |
| SQL brut pour filtrer par tenant        | Prisma client extension avec tenant auto-injecté  |
| State global Redux                      | Zustand pour UI, TanStack Query pour server state |
| `console.log` pour le debug             | `logger` de @repo/logger                          |
| Styles CSS inline                       | Classes Tailwind + tokens CSS variables           |
| Import relatif entre packages           | Import via `@repo/<package>`                      |

## Structure du Projet & Limites Architecturales

### Structure Complète du Répertoire

```
projex/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       ├── deploy-dev.yml
│       ├── deploy-rec.yml
│       └── deploy-prod.yml
├── apps/
│   ├── web/                          # Frontend Next.js 16.1
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── globals.css
│   │   │   │   ├── not-found.tsx
│   │   │   │   ├── error.tsx
│   │   │   │   ├── (auth)/
│   │   │   │   │   ├── layout.tsx
│   │   │   │   │   ├── login/page.tsx            # FR18
│   │   │   │   │   ├── register/page.tsx         # FR17
│   │   │   │   │   ├── verify/page.tsx
│   │   │   │   │   └── forgot-password/page.tsx
│   │   │   │   ├── (app)/
│   │   │   │   │   ├── layout.tsx                # Sidebar Linear (D1)
│   │   │   │   │   ├── dashboard/
│   │   │   │   │   │   ├── page.tsx              # FR2, FR6
│   │   │   │   │   │   └── loading.tsx
│   │   │   │   │   ├── project/[id]/
│   │   │   │   │   │   ├── page.tsx              # FR12 — Document-First (D6)
│   │   │   │   │   │   ├── loading.tsx
│   │   │   │   │   │   ├── create/page.tsx       # FR1, FR8 — Split View (D3)
│   │   │   │   │   │   ├── prompts/page.tsx      # FR13-16
│   │   │   │   │   │   └── share/page.tsx        # FR24
│   │   │   │   │   ├── settings/
│   │   │   │   │   │   ├── page.tsx              # FR19
│   │   │   │   │   │   ├── api-keys/page.tsx     # FR20
│   │   │   │   │   │   └── team/page.tsx         # FR22-23
│   │   │   │   │   └── admin/
│   │   │   │   │       └── page.tsx              # FR30
│   │   │   │   └── (review)/
│   │   │   │       ├── layout.tsx
│   │   │   │       └── project/[id]/share/[token]/page.tsx  # FR25
│   │   │   ├── components/
│   │   │   │   ├── ui/
│   │   │   │   └── features/
│   │   │   │       ├── dashboard/
│   │   │   │       │   ├── project-list.tsx
│   │   │   │       │   ├── dashboard-filters.tsx
│   │   │   │       │   └── empty-state.tsx
│   │   │   │       ├── project/
│   │   │   │       │   ├── document-view.tsx
│   │   │   │       │   ├── section-list.tsx
│   │   │   │       │   └── project-header.tsx
│   │   │   │       ├── generation/
│   │   │   │       │   ├── split-view.tsx
│   │   │   │       │   ├── free-input.tsx
│   │   │   │       │   ├── guided-input.tsx
│   │   │   │       │   ├── generation-output.tsx
│   │   │   │       │   └── prompt-list.tsx
│   │   │   │       ├── auth/
│   │   │   │       │   ├── login-form.tsx
│   │   │   │       │   ├── register-form.tsx
│   │   │   │       │   └── oauth-buttons.tsx
│   │   │   │       ├── team/
│   │   │   │       │   ├── member-list.tsx
│   │   │   │       │   ├── invite-form.tsx
│   │   │   │       │   └── role-selector.tsx
│   │   │   │       └── shared/
│   │   │   │           ├── sidebar.tsx
│   │   │   │           ├── command-palette.tsx
│   │   │   │           ├── bottom-bar.tsx
│   │   │   │           └── breadcrumb.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── use-streaming-generation.ts
│   │   │   │   ├── use-project-list.ts
│   │   │   │   ├── use-project.ts
│   │   │   │   ├── use-sections.ts
│   │   │   │   ├── use-prompts.ts
│   │   │   │   ├── use-auth.ts
│   │   │   │   └── use-clipboard.ts
│   │   │   ├── lib/
│   │   │   │   ├── api-client.ts
│   │   │   │   ├── auth.ts
│   │   │   │   ├── query-client.ts
│   │   │   │   └── utils.ts
│   │   │   ├── stores/
│   │   │   │   └── ui-store.ts
│   │   │   ├── styles/
│   │   │   │   └── tokens.css
│   │   │   └── middleware.ts
│   │   ├── public/
│   │   │   └── fonts/
│   │   ├── docker/Dockerfile
│   │   ├── next.config.ts
│   │   ├── tailwind.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── api/                          # Backend NestJS 11.1
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   ├── config/
│       │   │   ├── app.config.ts
│       │   │   ├── database.config.ts
│       │   │   ├── auth.config.ts
│       │   │   └── ai.config.ts
│       │   ├── common/
│       │   │   ├── guards/
│       │   │   │   ├── auth.guard.ts
│       │   │   │   ├── roles.guard.ts
│       │   │   │   └── tenant.guard.ts
│       │   │   ├── decorators/
│       │   │   │   ├── roles.decorator.ts
│       │   │   │   ├── public.decorator.ts
│       │   │   │   ├── current-user.decorator.ts
│       │   │   │   └── current-tenant.decorator.ts
│       │   │   ├── pipes/
│       │   │   │   └── zod-validation.pipe.ts
│       │   │   ├── filters/
│       │   │   │   └── global-exception.filter.ts
│       │   │   ├── interceptors/
│       │   │   │   ├── logging.interceptor.ts
│       │   │   │   └── response.interceptor.ts
│       │   │   └── middleware/
│       │   │       └── tenant.middleware.ts
│       │   ├── modules/
│       │   │   ├── auth/              # FR17-18
│       │   │   │   ├── auth.module.ts
│       │   │   │   ├── auth.controller.ts
│       │   │   │   ├── auth.service.ts
│       │   │   │   ├── dto/
│       │   │   │   └── __tests__/
│       │   │   ├── user/              # FR19-21
│       │   │   │   ├── user.module.ts
│       │   │   │   ├── user.controller.ts
│       │   │   │   ├── user.service.ts
│       │   │   │   ├── dto/
│       │   │   │   └── __tests__/
│       │   │   ├── project/           # FR1-7
│       │   │   │   ├── project.module.ts
│       │   │   │   ├── project.controller.ts
│       │   │   │   ├── project.service.ts
│       │   │   │   ├── dto/
│       │   │   │   └── __tests__/
│       │   │   ├── ai-generation/     # FR8-12, FR27-28
│       │   │   │   ├── ai-generation.module.ts
│       │   │   │   ├── ai-generation.controller.ts
│       │   │   │   ├── ai-generation.service.ts
│       │   │   │   ├── openrouter.service.ts
│       │   │   │   ├── prompt-template.service.ts
│       │   │   │   ├── dto/
│       │   │   │   └── __tests__/
│       │   │   ├── prompt/            # FR13-16
│       │   │   │   ├── prompt.module.ts
│       │   │   │   ├── prompt.controller.ts
│       │   │   │   ├── prompt.service.ts
│       │   │   │   ├── dto/
│       │   │   │   └── __tests__/
│       │   │   ├── team/              # FR22-26
│       │   │   │   ├── team.module.ts
│       │   │   │   ├── team.controller.ts
│       │   │   │   ├── team.service.ts
│       │   │   │   ├── invitation.service.ts
│       │   │   │   ├── dto/
│       │   │   │   └── __tests__/
│       │   │   ├── quota/             # FR29-30
│       │   │   │   ├── quota.module.ts
│       │   │   │   ├── quota.controller.ts
│       │   │   │   ├── quota.service.ts
│       │   │   │   └── __tests__/
│       │   │   ├── compliance/        # FR31-34
│       │   │   │   ├── compliance.module.ts
│       │   │   │   ├── compliance.controller.ts
│       │   │   │   ├── compliance.service.ts
│       │   │   │   ├── dto/
│       │   │   │   └── __tests__/
│       │   │   └── health/
│       │   │       ├── health.module.ts
│       │   │       └── health.controller.ts
│       │   └── prisma/
│       │       ├── prisma.module.ts
│       │       ├── prisma.service.ts
│       │       └── prisma.extension.ts
│       ├── prisma/
│       │   ├── schema.prisma
│       │   ├── migrations/
│       │   └── seed.ts
│       ├── docker/Dockerfile
│       ├── nest-cli.json
│       ├── tsconfig.json
│       ├── vitest.config.ts
│       └── package.json
│
├── packages/
│   ├── ui/                           # Design system Projex
│   │   ├── src/
│   │   │   ├── components/           # 17 composants Shadcn/ui
│   │   │   │   ├── button.tsx
│   │   │   │   ├── input.tsx
│   │   │   │   ├── textarea.tsx
│   │   │   │   ├── card.tsx
│   │   │   │   ├── dialog.tsx
│   │   │   │   ├── sheet.tsx
│   │   │   │   ├── toast.tsx
│   │   │   │   ├── skeleton.tsx
│   │   │   │   ├── tabs.tsx
│   │   │   │   ├── badge.tsx
│   │   │   │   ├── command.tsx
│   │   │   │   ├── tooltip.tsx
│   │   │   │   ├── avatar.tsx
│   │   │   │   ├── dropdown-menu.tsx
│   │   │   │   ├── popover.tsx
│   │   │   │   ├── progress.tsx
│   │   │   │   ├── table.tsx
│   │   │   │   ├── scroll-area.tsx
│   │   │   │   └── separator.tsx
│   │   │   ├── custom/               # 9 composants Projex
│   │   │   │   ├── project-row.tsx
│   │   │   │   ├── split-view-layout.tsx
│   │   │   │   ├── document-section.tsx
│   │   │   │   ├── streaming-text.tsx
│   │   │   │   ├── progress-badges.tsx
│   │   │   │   ├── guided-chat.tsx
│   │   │   │   ├── prompt-block.tsx
│   │   │   │   ├── input-quality-meter.tsx
│   │   │   │   └── inline-comment.tsx
│   │   │   ├── animations/
│   │   │   │   ├── transitions.ts
│   │   │   │   ├── streaming.ts
│   │   │   │   └── feedback.ts
│   │   │   ├── tokens/index.ts
│   │   │   └── index.ts
│   │   └── package.json
│   ├── types/                        # Types & Zod schemas partagés
│   │   ├── src/
│   │   │   ├── models/
│   │   │   │   ├── user.ts
│   │   │   │   ├── project.ts
│   │   │   │   ├── section.ts
│   │   │   │   ├── prompt.ts
│   │   │   │   ├── team.ts
│   │   │   │   └── invitation.ts
│   │   │   ├── schemas/
│   │   │   │   ├── auth.schema.ts
│   │   │   │   ├── project.schema.ts
│   │   │   │   ├── section.schema.ts
│   │   │   │   ├── prompt.schema.ts
│   │   │   │   ├── team.schema.ts
│   │   │   │   └── user.schema.ts
│   │   │   ├── enums/
│   │   │   │   ├── role.ts
│   │   │   │   ├── project-status.ts
│   │   │   │   ├── section-status.ts
│   │   │   │   └── error-code.ts
│   │   │   ├── api/
│   │   │   │   ├── api-response.ts
│   │   │   │   └── api-error.ts
│   │   │   └── index.ts
│   │   └── package.json
│   ├── constants/
│   ├── utils/
│   ├── logger/
│   ├── result/
│   ├── cache/
│   └── config/
│       ├── eslint-config/
│       └── typescript-config/
│
├── services/
│   ├── docker-compose.yml
│   ├── postgres/init/
│   └── grafana/dashboards/
│
├── docker/docker-compose.yml
├── turbo.json
├── pnpm-workspace.yaml
├── package.json
├── .env.example
├── .gitignore
└── .prettierrc
```

### Limites Architecturales

**Limites API :**

| Endpoint Group                               | Module        | Rôles          | FRs          |
| -------------------------------------------- | ------------- | -------------- | ------------ |
| `/api/v1/auth/*`                             | auth          | Public         | FR17-18      |
| `/api/v1/users/me`                           | user          | Authentifié    | FR19-21      |
| `/api/v1/projects/*`                         | project       | PM, Admin      | FR1-7        |
| `/api/v1/projects/:id/generate`              | ai-generation | PM             | FR8-12 (SSE) |
| `/api/v1/projects/:id/regenerate/:sectionId` | ai-generation | PM             | FR11 (SSE)   |
| `/api/v1/projects/:id/prompts`               | prompt        | PM             | FR13-16      |
| `/api/v1/teams/*`                            | team          | Admin          | FR22-24      |
| `/api/v1/teams/invitations/*`                | team          | Admin, PM      | FR24         |
| `/api/v1/quotas/*`                           | quota         | Admin          | FR29-30      |
| `/api/v1/compliance/*`                       | compliance    | Authentifié    | FR31-34      |
| `/api/v1/health`                             | health        | Public         | NFR18        |
| `/api/v1/share/:token`                       | project       | Public (token) | FR25         |

**Limites de données :**

| Entité          | Isolation tenant | Soft-delete (RGPD) |
| --------------- | ---------------- | ------------------ |
| User            | Non (global)     | Oui                |
| Tenant/Team     | Non (racine)     | Oui                |
| Project         | Oui (tenant_id)  | Oui                |
| DocumentSection | Via Project      | Oui                |
| Prompt          | Via Project      | Oui                |
| Invitation      | Oui (tenant_id)  | Non (expire)       |
| QuotaUsage      | Oui (tenant_id)  | Non                |

**Limites composants frontend :**

| Zone            | Layout                     | Composants principaux                                | State                         |
| --------------- | -------------------------- | ---------------------------------------------------- | ----------------------------- |
| (auth)          | Centré, minimal            | Auth forms, OAuth buttons                            | Auth.js session               |
| (app) Dashboard | Sidebar + liste dense (D1) | ProjectRow, filters, command palette                 | TanStack: projets             |
| (app) Create    | Split View (D3)            | FreeInput/GuidedInput, StreamingText, ProgressBadges | TanStack + Zustand: streaming |
| (app) Project   | Document-First (D6)        | DocumentSection, ProgressBadges, toolbar             | TanStack: sections            |
| (app) Prompts   | Document-First (D6)        | PromptBlock, copy button                             | TanStack: prompts             |
| (review)        | Document-First pur         | DocumentSection (lecture seule)                      | TanStack: sections            |

### Mapping Exigences → Structure

| Exigences                    | Backend                                    | Frontend                             | Packages                         |
| ---------------------------- | ------------------------------------------ | ------------------------------------ | -------------------------------- |
| **FR1-7** Gestion Projets    | `modules/project/`                         | `(app)/dashboard/`, `(app)/project/` | `@repo/types` models/project     |
| **FR8-12** Génération Doc IA | `modules/ai-generation/`                   | `features/generation/`               | `@repo/ui` custom/streaming-text |
| **FR13-16** Prompts IA       | `modules/prompt/`                          | `(app)/project/[id]/prompts/`        | `@repo/ui` custom/prompt-block   |
| **FR17-21** Auth & Users     | `modules/auth/`, `modules/user/`           | `(auth)/`, `lib/auth.ts`             | `@repo/types` schemas/auth       |
| **FR22-26** Équipe & RBAC    | `modules/team/`, `common/guards/`          | `settings/team/`                     | `@repo/types` enums/role         |
| **FR27-30** IA & Quotas      | `modules/ai-generation/`, `modules/quota/` | `settings/api-keys/`, `admin/`       | `@repo/constants`                |
| **FR31-35** RGPD             | `modules/compliance/`                      | `settings/`                          | `@repo/types` schemas            |

### Points d'Intégration

**Intégrations externes :**

| Service      | Fichier                                       | Usage                   |
| ------------ | --------------------------------------------- | ----------------------- |
| OpenRouter   | `modules/ai-generation/openrouter.service.ts` | Génération IA streaming |
| Google OAuth | `apps/web/src/lib/auth.ts`                    | Authentification        |
| Resend       | `modules/team/invitation.service.ts`          | Emails                  |
| PostgreSQL   | `prisma/prisma.service.ts`                    | Données                 |

**Flux de données principal :**

```
User Input → React Hook Form + Zod → API Client
→ NestJS (ZodValidationPipe → Controller → Service → tryCatchAsync)
→ Prisma (tenant extension) → PostgreSQL
→ ResponseInterceptor { data } → TanStack Query cache → UI
```

**Flux streaming IA :**

```
"Générer" → EventSource → NestJS SSE → ai-generation.service
→ openrouter.service (streaming) → OpenRouter API
→ SSE events { section, content, status }
→ StreamingText → DocumentSection → TanStack invalidation
```

## Résultats de Validation de l'Architecture

### Validation de Cohérence ✅

**Compatibilité des Décisions :**
Toutes les décisions technologiques sont compatibles et fonctionnent ensemble sans conflit :

- Next.js 16.1 + Auth.js v5 + Prisma 7.2 — chaîne frontend-auth-ORM validée, adapter Prisma officiel disponible
- NestJS 11.1 + Prisma 7.2 — intégration native via `@nestjs/prisma`, client extensions supportées
- TanStack Query v5 + Zustand — séparation claire server state/UI state, pas de chevauchement
- Turborepo 2.8 + pnpm workspaces — orchestration monorepo validée, cache distant compatible
- Shadcn/ui (radix-ui unifié) + Tailwind CSS + Framer Motion — pas de conflit CSS-in-JS, composition fluide
- Auth.js v5 JWT + NestJS Guards — validation JWT côté API, RBAC cohérent
- AES-256-GCM (BYOK) + PostgreSQL — chiffrement applicatif compatible stockage relationnel

Aucune contradiction détectée entre les décisions.

**Cohérence des Patterns :**
Les patterns d'implémentation supportent pleinement les décisions architecturales :

- Pattern `tryCatchAsync` + `match` (@repo/result) → cohérent avec le format d'erreur API standardisé
- Conventions de nommage (PascalCase tables, camelCase colonnes, kebab-case fichiers) → alignées avec les conventions Prisma/NestJS/Next.js
- Co-location tests frontend (.test.tsx) + séparation tests backend (**tests**/) → adaptées aux outils de chaque stack
- Pattern ResponseInterceptor → cohérent avec le format `{ data, meta }` défini

**Alignement de la Structure :**
La structure projet supporte toutes les décisions architecturales :

- Monorepo Turborepo avec packages partagés (`@repo/types`, `@repo/ui`, `@repo/result`, `@repo/constants`, `@repo/cache`) → favorise la réutilisation et la cohérence
- Organisation par feature (modules NestJS) → alignée avec l'isolation multi-tenant par client extensions
- Route groups Next.js (`(app)`, `(auth)`, `(marketing)`) → supportent les 3 layouts définis (D1, D3, D6)
- Points d'intégration clairement structurés (4 services externes mappés à des fichiers spécifiques)

### Validation de Couverture des Exigences ✅

**Couverture des Exigences Fonctionnelles (35/35 FRs) :**

| Catégorie          | FRs       | Support Architectural                                    | Statut     |
| ------------------ | --------- | -------------------------------------------------------- | ---------- |
| Gestion Projets    | FR1-FR7   | `modules/project/` + dashboard routes + CRUD patterns    | ✅ Couvert |
| Génération Doc IA  | FR8-FR12  | `modules/ai-generation/` + SSE streaming + OpenRouter    | ✅ Couvert |
| Prompts IA         | FR13-FR16 | `modules/prompt/` + templates + clipboard API            | ✅ Couvert |
| Auth & Users       | FR17-FR21 | Auth.js v5 + `modules/auth/` + BYOK AES-256-GCM          | ✅ Couvert |
| Équipe & RBAC      | FR22-FR26 | `modules/team/` + guards RBAC + Resend invitations       | ✅ Couvert |
| Config IA & Quotas | FR27-FR30 | `modules/quota/` + OpenRouter multi-modèle               | ✅ Couvert |
| Conformité RGPD    | FR31-FR35 | `modules/compliance/` + soft-delete + export/suppression | ✅ Couvert |

**Couverture des Exigences Non-Fonctionnelles (19/19 NFRs) :**

| Catégorie     | NFRs     | Support Architectural                                | Statut     |
| ------------- | -------- | ---------------------------------------------------- | ---------- |
| Performance   | NFR1-4   | TanStack Query cache, Prisma optimisé, SSE streaming | ✅ Couvert |
| Sécurité      | NFR5-9   | AES-256-GCM, HTTPS, JWT 15min, RBAC guards, env vars | ✅ Couvert |
| Scalabilité   | NFR10-12 | Client extensions multi-tenant, Railway scaling      | ✅ Couvert |
| Accessibilité | NFR13-15 | Radix primitives, aria-live, navigation clavier      | ✅ Couvert |
| Intégration   | NFR16-17 | Gestion erreurs OpenRouter, config modèle DB         | ✅ Couvert |
| Fiabilité     | NFR18-19 | Railway uptime, retry SSE, sauvegarde input          | ✅ Couvert |

### Validation de Préparation à l'Implémentation ✅

**Complétude des Décisions :**

- Toutes les décisions critiques documentées avec versions vérifiées (web search Février 2026)
- 28 points de conflit identifiés et résolus avec patterns explicites
- 9 directives d'enforcement obligatoires pour les agents IA
- 7 anti-patterns documentés avec alternatives correctes
- Exemples concrets fournis pour chaque catégorie de pattern

**Complétude de la Structure :**

- Arborescence complète ~120+ fichiers/répertoires définie
- Tous les modules backend, routes frontend, et packages partagés spécifiés
- Points d'intégration mappés à des fichiers spécifiques
- Frontières des composants clairement délimitées (API, données, frontend, services)

**Complétude des Patterns :**

- Conventions de nommage exhaustives (DB, API, code, fichiers)
- Formats de communication standardisés (événements, état, erreurs)
- Patterns de processus complets (error handling, loading states, validation)
- Flux de données principal et flux streaming IA documentés

### Résultats de l'Analyse de Gaps

**Gaps Critiques : Aucun** ✅

Aucun gap bloquant l'implémentation n'a été identifié.

**Gaps Importants (Non-bloquants) :**

1. **Schéma Prisma détaillé** — Les entités sont listées (User, Tenant, Project, Document, ApiKey, Invitation, AuditLog) mais le schéma complet avec relations et index n'est pas dans ce document. → _Sera défini lors de la phase d'implémentation, les entités et relations sont suffisamment claires pour guider les agents._

2. **Templates de prompts IA** — La structure des templates prompts (FR13-16) est architecturalement supportée mais le contenu des templates n'est pas défini. → _Relève du contenu métier, pas de l'architecture. Sera créé lors de l'implémentation._

3. **Configuration CORS détaillée** — Les origines autorisées et headers ne sont pas explicitement listés. → _Configuration d'environnement, sera définie par environnement (dev/staging/prod) lors du setup._

**Gaps Nice-to-Have :**

1. **Storybook** — Pas de configuration Storybook définie pour le développement composants isolés
2. **Tests E2E** — Structure définie mais framework E2E spécifique non choisi (Playwright recommandé)
3. **Configuration Swagger détaillée** — Swagger mentionné mais DTOs et décorateurs spécifiques non détaillés

### Checklist de Complétude de l'Architecture

**✅ Analyse des Exigences**

- [x] Contexte projet analysé en profondeur (35 FRs, 19 NFRs)
- [x] Échelle et complexité évaluées (Medium-High)
- [x] Contraintes techniques identifiées (brownfield Nexu, budget freemium)
- [x] Préoccupations transversales mappées (8 concerns)

**✅ Décisions Architecturales**

- [x] Décisions critiques documentées avec versions vérifiées
- [x] Stack technologique entièrement spécifié
- [x] Patterns d'intégration définis
- [x] Considérations de performance adressées

**✅ Patterns d'Implémentation**

- [x] Conventions de nommage établies
- [x] Patterns de structure définis
- [x] Patterns de communication spécifiés
- [x] Patterns de processus documentés

**✅ Structure Projet**

- [x] Arborescence complète définie (~120+ fichiers)
- [x] Frontières des composants établies
- [x] Points d'intégration mappés
- [x] Mapping exigences → structure complet

### Évaluation de Préparation de l'Architecture

**Statut Global : PRÊT POUR L'IMPLÉMENTATION**

**Niveau de Confiance : Élevé** — basé sur les résultats de validation

**Points Forts :**

- Couverture complète 35/35 FRs et 19/19 NFRs
- 28 points de conflit résolus préventivement pour la cohérence inter-agents
- Stack technologique vérifié et à jour (versions Février 2026)
- Architecture brownfield pragmatique basée sur le monorepo Nexu existant
- Séparation claire des responsabilités (frontend/backend/packages partagés)
- Patterns d'erreur et de streaming robustes (tryCatchAsync, SSE, retry)

**Axes d'Amélioration Future :**

- Schéma Prisma complet avec migrations (phase implémentation)
- Configuration Storybook pour développement composants
- Framework E2E (Playwright) et scénarios de test
- Monitoring avancé et alerting (post-MVP)
- Migration multi-tenant vers bases séparées (V2)

### Directives de Handoff pour l'Implémentation

**Directives pour les Agents IA :**

- Suivre toutes les décisions architecturales exactement comme documentées
- Utiliser les patterns d'implémentation de manière cohérente dans tous les composants
- Respecter la structure projet et les frontières définies
- Se référer à ce document pour toutes les questions architecturales
- Appliquer les 9 directives d'enforcement obligatoires
- Éviter les 7 anti-patterns documentés

**Priorité d'Implémentation Initiale :**

1. Setup monorepo Turborepo + packages partagés (`@repo/types`, `@repo/result`, `@repo/constants`)
2. Configuration Prisma 7.2 + schéma initial + client extensions multi-tenant
3. Auth.js v5 + NestJS guards RBAC
4. CRUD Projets (FR1-7) — fondation pour toutes les features
5. Génération IA streaming (FR8-12) — valeur métier principale
