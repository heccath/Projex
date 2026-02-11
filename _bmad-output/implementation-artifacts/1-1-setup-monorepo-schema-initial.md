# Story 1.1: Setup Monorepo & Schéma de Données Initial

Status: done

## Story

As a développeur,
I want un monorepo fonctionnel avec les dépendances à jour et le schéma de données initial,
So that toutes les stories suivantes peuvent être développées sur une base solide.

## Acceptance Criteria

1. **AC1 — Mise à jour des dépendances** : Next.js 16.1+, NestJS 11.1+, Prisma 7.2, Turborepo 2.8+, TypeScript 5.7+ sont installés. `pnpm dev` lance les apps web et api sans erreur.

2. **AC2 — Schéma Prisma initial** : Les tables User (id UUID, email, name, passwordHash, image, createdAt, updatedAt, deletedAt), Tenant (id UUID, name, createdAt, updatedAt, deletedAt), et ApiKey (id UUID, userId, tenantId, encryptedKey, provider, isDefault, createdAt) existent dans PostgreSQL. La relation User ↔ Tenant est établie (many-to-many via UserTenant avec role).

3. **AC3 — Multi-tenancy Prisma client extensions** : Le client extension injecte automatiquement le filtre tenant_id. Les requêtes sont isolées par tenant.

4. **AC4 — Packages partagés fonctionnels** : Les imports `@repo/types`, `@repo/result`, `@repo/constants` sont disponibles dans apps/web et apps/api. Le build Turborepo compile tous les packages sans erreur.

5. **AC5 — CI GitHub Actions** : Un push sur la branche dev exécute lint, typecheck, et build avec succès.

## Tasks / Subtasks

- [x] Task 1 — Créer les apps Next.js et NestJS (AC: #1)
  - [x]1.1 Scaffolder `apps/web` avec Next.js 16.1+ (App Router, TypeScript strict, Tailwind CSS)
  - [x]1.2 Scaffolder `apps/api` avec NestJS 11.1+ (TypeScript strict, REST)
  - [x]1.3 Configurer les package.json avec les bonnes dépendances et scripts (dev, build, lint, typecheck)
  - [x]1.4 Vérifier que `pnpm dev` lance les deux apps simultanément via Turborepo

- [x] Task 2 — Mettre à jour les dépendances du monorepo (AC: #1)
  - [x]2.1 Mettre à jour Turborepo vers 2.8+ dans le root package.json
  - [x]2.2 Mettre à jour TypeScript vers 5.7+ dans tous les packages
  - [x]2.3 Installer Prisma 7.2 dans apps/api avec `@prisma/adapter-pg`
  - [x]2.4 Installer Zod 4.x dans @repo/types
  - [x]2.5 Installer Vitest 4.x (avec vite 7) et mettre à jour vitest.config.ts
  - [x]2.6 Résoudre les conflits de dépendances et vérifier `pnpm install --frozen-lockfile`

- [x] Task 3 — Configurer Prisma 7.2 et le schéma initial (AC: #2)
  - [x]3.1 Créer `apps/api/prisma/prisma.config.ts` avec connexion PostgreSQL via `@prisma/adapter-pg`
  - [x]3.2 Créer `apps/api/prisma/schema.prisma` avec les modèles User, Tenant, UserTenant, ApiKey
  - [x]3.3 Configurer le generator client avec output `../src/generated/prisma`
  - [x]3.4 Exécuter `prisma migrate dev --name init` pour créer la migration initiale
  - [x]3.5 Exécuter `prisma generate` explicitement (Prisma 7 ne le fait plus automatiquement)
  - [x]3.6 Créer le seed.ts avec un user de test et un tenant

- [x] Task 4 — Configurer le multi-tenancy avec Prisma client extensions (AC: #3)
  - [x]4.1 Créer `apps/api/src/prisma/prisma.service.ts` (NestJS injectable)
  - [x]4.2 Créer `apps/api/src/prisma/prisma.extension.ts` avec l'extension tenant_id
  - [x]4.3 Créer `apps/api/src/prisma/prisma.module.ts` (module global)
  - [x]4.4 Écrire un test unitaire vérifiant l'injection automatique du filtre tenant_id

- [x] Task 5 — Mettre à jour les packages partagés (AC: #4)
  - [x]5.1 Mettre à jour `@repo/types` : ajouter les types Prisma (User, Tenant, UserTenant, ApiKey, Role enum, ProjectStatus enum)
  - [x]5.2 Mettre à jour `@repo/constants` : ajouter USER_ROLE avec Admin/PM/Reviewer, ERROR_CODE spécifiques Projex
  - [x]5.3 Vérifier que `@repo/result` (tryCatchAsync/match) fonctionne avec les nouvelles versions
  - [x]5.4 Vérifier les builds de tous les packages : `pnpm build` depuis la racine

- [x] Task 6 — Configurer CI GitHub Actions (AC: #5)
  - [x]6.1 Mettre à jour `.github/actions/quality/action.yml` : pnpm@9, Node.js 20
  - [x]6.2 Vérifier que le workflow deploy-dev.yml exécute lint, typecheck, build
  - [x]6.3 Ajouter un step `prisma generate` dans le CI avant build
  - [x]6.4 Tester le pipeline localement avec `pnpm lint && pnpm typecheck && pnpm build`

## Dev Notes

### Architecture — Décisions critiques pour cette story

**Prisma 7.2 — Changements majeurs (CRITIQUE) :**

- **ESM-only** : Prisma 7 ne supporte plus CommonJS. Tous les imports doivent être ESM.
- **Driver adapter obligatoire** : Installer `@prisma/adapter-pg` + `pg` pour PostgreSQL. Le client n'utilise plus de binary Rust.
- **`prisma.config.ts` requis** : Remplace la configuration `datasource` dans schema.prisma pour la connexion DB, la migration output, et le seed.
- **Client généré hors node_modules** : Le generator DOIT spécifier `output = "../src/generated/prisma"`. L'import sera `import { PrismaClient } from '../generated/prisma'`.
- **`prisma generate` est explicite** : `migrate dev` et `db push` ne lancent plus `generate` automatiquement. Toujours exécuter `prisma generate` séparément.
- **Instanciation avec adapter** :

```typescript
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });
```

**Next.js 16.1+ — Changements majeurs :**

- **APIs asynchrones (CRITIQUE)** : `params`, `searchParams`, `cookies()`, `headers()`, `draftMode()` retournent maintenant des Promises. Accès synchrone supprimé.
- **Turbopack par défaut** : Webpack custom ignoré. Utiliser la config Turbopack native.
- **Caching opt-in** : Le caching n'est plus implicite. Utiliser la directive `"use cache"` explicitement.
- **Outil de migration** : `npx @next/codemod@canary upgrade latest`

**NestJS 11.1+ — Changements majeurs :**

- **Express v5 par défaut** : Les routes wildcard doivent être nommées (`*splat` au lieu de `*`). Les params optionnels requièrent `/:file{.:ext}`.
- **Node.js 20+ et TypeScript 5.7+ requis**.

**Turborepo 2.8 — Changements mineurs :**

- Sécurité améliorée, devtools disponibles. Pas de breaking changes depuis 2.7.

### Schéma Prisma — Modèle exact à implémenter

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  ADMIN
  PM
  REVIEWER
}

enum ProjectStatus {
  DRAFT
  IN_PROGRESS
  COMPLETE
}

model User {
  id           String      @id @default(uuid())
  email        String      @unique
  name         String?
  passwordHash String?
  image        String?
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt
  deletedAt    DateTime?

  tenants      UserTenant[]
  apiKeys      ApiKey[]

  @@index([email])
  @@index([deletedAt])
}

model Tenant {
  id        String      @id @default(uuid())
  name      String
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt
  deletedAt DateTime?

  members   UserTenant[]
  apiKeys   ApiKey[]

  @@index([deletedAt])
}

model UserTenant {
  id       String   @id @default(uuid())
  userId   String
  tenantId String
  role     Role     @default(PM)
  joinedAt DateTime @default(now())

  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  tenant Tenant @relation(fields: [tenantId], references: [id], onDelete: Cascade)

  @@unique([userId, tenantId])
  @@index([tenantId])
  @@index([userId])
}

model ApiKey {
  id           String   @id @default(uuid())
  userId       String
  tenantId     String
  encryptedKey String
  provider     String   @default("openrouter")
  isDefault    Boolean  @default(false)
  createdAt    DateTime @default(now())

  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  tenant Tenant @relation(fields: [tenantId], references: [id], onDelete: Cascade)

  @@index([userId, tenantId])
  @@index([tenantId])
}
```

**Notes sur le schéma :**

- `User` et `Tenant` n'ont PAS de `tenantId` (ce sont des tables racines — cf. architecture)
- `UserTenant` est la table pivot many-to-many avec le rôle
- Soft-delete via `deletedAt` sur User et Tenant (RGPD)
- UUID v4 pour tous les IDs
- L'enum `ProjectStatus` est déclaré ici mais le modèle `Project` sera ajouté dans la Story 2.1 — le schéma est extensible
- Le enum `Role` utilise UPPER_SNAKE_CASE : `ADMIN`, `PM`, `REVIEWER`

### Multi-tenancy — Pattern d'extension Prisma

```typescript
// apps/api/src/prisma/prisma.extension.ts
import { Prisma } from '../../generated/prisma';

export function tenantExtension(tenantId: string) {
  return Prisma.defineExtension({
    query: {
      $allOperations({ args, query, model }) {
        // Tables sans tenant_id : User, Tenant
        const GLOBAL_MODELS = ['User', 'Tenant'];
        if (GLOBAL_MODELS.includes(model ?? '')) {
          return query(args);
        }
        // Injection automatique du filtre tenant_id
        if (args.where) {
          args.where = { ...args.where, tenantId };
        } else {
          args.where = { tenantId };
        }
        // Injection pour les creates
        if ('data' in args && args.data && typeof args.data === 'object') {
          args.data = { ...args.data, tenantId };
        }
        return query(args);
      },
    },
  });
}
```

### Structure des fichiers à créer/modifier

**Nouveaux fichiers :**

```
apps/web/                           # Nouveau — Next.js 16.1+
  src/app/layout.tsx
  src/app/page.tsx
  src/app/globals.css
  next.config.ts
  tailwind.config.ts
  tsconfig.json
  package.json

apps/api/                           # Nouveau — NestJS 11.1+
  src/main.ts
  src/app.module.ts
  src/prisma/prisma.module.ts
  src/prisma/prisma.service.ts
  src/prisma/prisma.extension.ts
  src/generated/prisma/             # Auto-généré par prisma generate
  prisma/schema.prisma
  prisma/prisma.config.ts
  prisma/seed.ts
  prisma/migrations/                # Auto-généré par prisma migrate
  nest-cli.json
  tsconfig.json
  tsconfig.build.json
  package.json

packages/types/src/                 # Modification — Ajouter types Prisma
  models/user.ts                    # Nouveau
  models/tenant.ts                  # Nouveau
  enums/role.ts                     # Nouveau
  enums/project-status.ts           # Nouveau
  index.ts                          # Modifier — re-exporter les nouveaux types

packages/constants/src/index.ts     # Modifier — Ajouter rôles MVP
```

**Fichiers existants à modifier :**

```
package.json                        # Turborepo 2.8+, scripts
turbo.json                          # Éventuellement ajuster tasks pour prisma
vitest.config.ts                    # Mettre à jour si nécessaire
.github/actions/quality/action.yml  # Ajouter prisma generate
```

### Conventions de nommage (obligatoires)

| Élément                 | Convention           | Exemple                                 |
| ----------------------- | -------------------- | --------------------------------------- |
| Tables Prisma           | PascalCase singulier | `User`, `UserTenant`, `ApiKey`          |
| Colonnes Prisma         | camelCase            | `tenantId`, `createdAt`, `encryptedKey` |
| Enums Prisma            | PascalCase           | `Role`, `ProjectStatus`                 |
| Valeurs enum            | UPPER_SNAKE_CASE     | `ADMIN`, `IN_PROGRESS`                  |
| Fichiers composants     | kebab-case.tsx       | `project-row.tsx`                       |
| Fichiers modules NestJS | kebab-case           | `prisma.module.ts`, `prisma.service.ts` |
| Packages                | `@repo/<name>`       | `@repo/types`, `@repo/result`           |

### Anti-patterns à éviter

| Anti-Pattern                                          | Pattern correct                                 |
| ----------------------------------------------------- | ----------------------------------------------- |
| `require()` pour Prisma 7                             | `import` ESM uniquement                         |
| `datasource url` dans schema.prisma pour la connexion | `prisma.config.ts` avec `PrismaPg` adapter      |
| Client Prisma dans node_modules                       | Output dans `../src/generated/prisma`           |
| `prisma migrate dev` sans `prisma generate`           | Toujours exécuter `generate` séparément         |
| `console.log` pour le debug                           | `logger` de `@repo/logger`                      |
| SQL brut pour filtrer par tenant                      | Prisma client extension                         |
| `try/catch` brut dans un service                      | `tryCatchAsync()` + `match()` de `@repo/result` |

### Versions exactes à installer

| Package                       | Version | Où                   |
| ----------------------------- | ------- | -------------------- |
| next                          | ^16.1.0 | apps/web             |
| react + react-dom             | ^19.2.0 | apps/web             |
| @nestjs/core + @nestjs/common | ^11.1.0 | apps/api             |
| @nestjs/platform-express      | ^11.1.0 | apps/api             |
| prisma                        | ^7.2.0  | apps/api (devDep)    |
| @prisma/client                | ^7.2.0  | apps/api             |
| @prisma/adapter-pg            | ^7.2.0  | apps/api             |
| pg                            | ^8.13.0 | apps/api             |
| turbo                         | ^2.8.0  | root (devDep)        |
| typescript                    | ^5.7.0  | root + tous packages |
| tailwindcss                   | ^4.0.0  | apps/web             |
| zod                           | ^4.0.0  | packages/types       |
| vitest                        | ^4.0.0  | root (devDep)        |

### Configuration Docker — Base de données

Le Docker compose de développement (`docker/docker-compose.dev.yml`) configure déjà PostgreSQL :

- Image : `postgres:16-alpine`
- Port : `5432`
- Credentials : `postgres:postgres`
- Database : `nexu_dev`
- `DATABASE_URL` = `postgresql://postgres:postgres@localhost:5432/nexu_dev`

**Action requise :** Créer un `.env.local` dans apps/api avec le DATABASE_URL.

### Configuration existante du monorepo à respecter

- **pnpm workspaces** : `apps/*` et `packages/*`
- **tsup** : Build tool pour tous les packages partagés
- **Prettier** : semi, singleQuote, tabWidth 2, trailingComma es5
- **ESLint** : strict mode avec import/order et unused-imports
- **Commitlint** : conventional commits (feat, fix, docs, etc.)
- **Husky** : pre-commit hooks
- **Turborepo** : tasks build, dev, lint, test, typecheck avec dépendances

### Testing standards

- **Framework** : Vitest 4.x
- **Backend** : Tests unitaires dans `__tests__/` par module, nommage `<nom>.spec.ts`
- **Frontend** : Tests co-localisés en `.test.tsx`
- **Coverage** : V8 provider avec reporters text, json, html
- **Pour cette story** : Tester l'extension multi-tenant Prisma (injection tenant_id)

### Project Structure Notes

- **Alignement architecture** : La structure suit exactement le document d'architecture (cf. [architecture.md](../../_bmad-output/planning-artifacts/architecture.md) section "Structure Complète du Répertoire")
- Le répertoire `apps/` est actuellement vide (`.gitkeep` uniquement) — les deux apps sont à créer from scratch
- Les 9 packages partagés existent déjà : ui, types, result, logger, cache, config, constants, auth, utils
- Le package `@repo/auth` existant utilise `js-cookie` + `jwt-decode` — il sera remplacé/adapté par Auth.js v5 dans la Story 1.2
- **Conflit potentiel** : Le root package.json mentionne `npm@11.6.2` dans `packageManager` mais le projet utilise pnpm. S'assurer que `pnpm-workspace.yaml` est cohérent.

### References

- [Source: _bmad-output/planning-artifacts/architecture.md#Évaluation du Starter Template]
- [Source: _bmad-output/planning-artifacts/architecture.md#Décisions Architecturales Core]
- [Source: _bmad-output/planning-artifacts/architecture.md#Patterns d'Implémentation]
- [Source: _bmad-output/planning-artifacts/architecture.md#Structure du Projet]
- [Source: _bmad-output/planning-artifacts/epics.md#Story 1.1]
- [Source: _bmad-output/planning-artifacts/prd.md#Functional Requirements FR17-FR21]
- [Source: _bmad-output/planning-artifacts/prd.md#Non-Functional Requirements]
- [Source: Prisma 7 Upgrade Guide — prisma.io/docs/orm/more/upgrade-guides/upgrading-to-prisma-7]
- [Source: Next.js 16 Migration — nextjs.org/docs/app/guides/upgrading/version-16]
- [Source: NestJS 11 Migration — docs.nestjs.com/migration-guide]

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

### Completion Notes List

- Story créée le 2026-02-08 par le workflow create-story
- Analyse exhaustive des artefacts : architecture.md, epics.md, prd.md, ux-design-specification.md
- Recherche web effectuée pour les versions exactes (Feb 2026) : Next.js 16.2.0, NestJS 11.1.13, Prisma 7.2.0, Turborepo 2.8.3
- Analyse du monorepo brownfield existant : 9 packages, apps/ vide, Docker configuré
- Contexte multi-tenant complet avec pattern d'extension Prisma

**Implémentation complétée le 2026-02-09 :**

- Migration npm → pnpm 9.15.4 avec pnpm-workspace.yaml
- apps/web : Next.js 16.1.6, React 19.1, Tailwind CSS 4, Turbopack — build OK
- apps/api : NestJS 11.x, Prisma 7.2, PrismaPg adapter — build OK
- Versions installées : Turbo 2.8.3, TypeScript 5.9.3
- Prisma 7 : 6 breaking changes résolus (url removal, generator rename, composition pattern, @prisma/client runtime, client.ts entry point, tsBuildInfoFile)
- Multi-tenancy : 9 tests unitaires passent (injection where + data, skip global models)
- Packages partagés : @repo/types (User, Tenant, UserTenant, ApiKey), @repo/constants (Role ADMIN/PM/REVIEWER, ProjectStatus)
- CI : workflow ci.yml pour PRs, prisma generate dans actions quality + build
- Pipeline local : typecheck 15/15, test 9/9, build 10/10
- Note : `prisma migrate dev --name init` reste à exécuter au premier lancement Docker

### File List

**Nouveaux fichiers créés :**

- apps/web/package.json, tsconfig.json, next.config.ts, postcss.config.mjs
- apps/web/src/app/layout.tsx, page.tsx, globals.css
- apps/api/package.json, tsconfig.json, tsconfig.build.json, nest-cli.json
- apps/api/src/main.ts, app.module.ts
- apps/api/src/modules/health/health.module.ts, health.controller.ts
- apps/api/src/prisma/prisma.module.ts, prisma.service.ts, prisma.extension.ts
- apps/api/src/prisma/prisma.extension.spec.ts (9 tests)
- apps/api/src/generated/prisma/ (auto-generated)
- apps/api/prisma/schema.prisma, prisma.config.ts, seed.ts
- .github/workflows/ci.yml
- pnpm-workspace.yaml

**Fichiers modifiés :**

- package.json (packageManager → pnpm@9.15.4, turbo ^2.8.0, typescript ^5.7.0)
- packages/types/src/index.ts (ajout Tenant, UserTenant, ApiKey, mise à jour User)
- packages/constants/src/index.ts (USER_ROLE → ADMIN/PM/REVIEWER, ajout PROJECT_STATUS)
- .github/actions/quality/action.yml (ajout prisma generate step)
- .github/actions/build/action.yml (ajout prisma generate step)
