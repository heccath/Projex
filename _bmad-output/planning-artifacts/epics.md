---
stepsCompleted: [1, 2, 3, 4]
status: complete
inputDocuments:
  - prd.md
  - architecture.md
  - ux-design-specification.md
---

# Projex - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for Projex, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

**Gestion de Projets (7 FRs) :**

- FR1 : Le PM peut créer un nouveau projet en décrivant son idée en langage naturel
- FR2 : Le PM peut organiser et gérer ses projets depuis un tableau de bord
- FR3 : Le PM peut suivre le niveau de maturité de chaque projet
- FR4 : Le PM peut modifier les informations d'un projet existant
- FR5 : Le PM peut supprimer un projet avec confirmation
- FR6 : L'Admin peut voir l'ensemble des projets de son équipe depuis un tableau de bord
- FR7 : Chaque utilisateur ne voit que les projets auxquels il est assigné ou qu'il a créés

**Génération de Documentation IA (5 FRs) :**

- FR8 : Le PM peut générer une documentation projet structurée à partir de sa description en langage naturel
- FR9 : La documentation générée couvre les sections : vision produit, exigences fonctionnelles, spécifications techniques, stack recommandée
- FR10 : Le PM peut éditer et affiner la documentation générée par l'IA
- FR11 : Le PM peut regénérer tout ou partie de la documentation
- FR12 : La documentation générée est consultable par tous les membres assignés au projet

**Génération de Prompts IA (4 FRs) :**

- FR13 : Le PM peut générer des prompts IA contextualisés basés sur la documentation du projet
- FR14 : Les prompts générés sont directement exploitables dans des outils comme Claude Code
- FR15 : Le PM peut copier les prompts générés pour les utiliser en dehors de Projex
- FR16 : Le PM peut éditer les prompts générés avant de les partager

**Utilisateurs & Authentification (5 FRs) :**

- FR17 : Un visiteur peut s'inscrire avec un compte gratuit (freemium)
- FR18 : Un utilisateur peut se connecter et se déconnecter de la plateforme
- FR19 : Un utilisateur peut gérer son profil et ses paramètres de compte
- FR20 : Un utilisateur peut configurer sa propre clé API IA dans ses paramètres (BYOK)
- FR21 : La plateforme fournit une clé API par défaut non visible par l'utilisateur

**Équipe & Contrôle d'Accès (5 FRs) :**

- FR22 : L'Admin peut inviter des membres dans son équipe
- FR23 : L'Admin peut attribuer un rôle (Admin, PM, Reviewer) à chaque membre
- FR24 : Le PM peut inviter un reviewer externe en lecture seule sur un projet
- FR25 : Le Reviewer peut accéder en lecture seule à la documentation des projets auxquels il est invité
- FR26 : Les données d'une équipe sont isolées et inaccessibles aux autres équipes

**Configuration IA & Quotas (4 FRs) :**

- FR27 : La plateforme s'intègre à OpenRouter pour supporter plusieurs fournisseurs d'IA
- FR28 : L'utilisateur peut choisir le modèle IA à utiliser via sa configuration OpenRouter
- FR29 : La plateforme applique un quota global d'utilisation IA par utilisateur
- FR30 : L'Admin peut consulter l'utilisation IA de son équipe

**Conformité & Données (5 FRs) :**

- FR31 : L'utilisateur peut demander l'accès à ses données personnelles (RGPD)
- FR32 : L'utilisateur peut demander la suppression de ses données personnelles (RGPD)
- FR33 : L'utilisateur peut exporter ses données projet (portabilité)
- FR34 : La plateforme informe l'utilisateur du traitement de ses données via une politique de confidentialité
- FR35 : Les clés API utilisateurs sont stockées de manière sécurisée et ne sont jamais réaffichées après saisie

### NonFunctional Requirements

**Performance (4 NFRs) :**

- NFR1 : La génération de documentation IA complète s'effectue en moins de 30 secondes
- NFR2 : La génération de prompts IA s'effectue en moins de 30 secondes
- NFR3 : Les actions utilisateur classiques (navigation, chargement de pages, CRUD) répondent en moins de 2 secondes
- NFR4 : Le tableau de bord se charge en moins de 3 secondes, quel que soit le nombre de projets affichés

**Sécurité (5 NFRs) :**

- NFR5 : Les clés API utilisateurs sont chiffrées avant stockage et ne sont jamais exposées en clair dans l'interface, les logs ou les réponses API
- NFR6 : Toutes les communications client-serveur sont chiffrées via HTTPS/TLS
- NFR7 : Les sessions utilisateur expirent après une période d'inactivité configurable
- NFR8 : Les requêtes API vérifient les permissions utilisateur à chaque appel (isolation par assignation)
- NFR9 : La clé API par défaut de la plateforme n'est jamais transmise ni visible côté client

**Scalabilité (3 NFRs) :**

- NFR10 : La plateforme supporte 30 utilisateurs simultanés au lancement
- NFR11 : La plateforme supporte 200 utilisateurs simultanés à 12 mois sans dégradation de performance supérieure à 10%
- NFR12 : L'architecture permet la migration vers des bases séparées par tenant sans interruption de service majeure

**Accessibilité (3 NFRs) :**

- NFR13 : L'interface respecte les standards WCAG 2.1 niveau AA dès le MVP
- NFR14 : Toutes les fonctionnalités sont accessibles au clavier
- NFR15 : Les contenus générés par l'IA sont structurés avec une hiérarchie sémantique correcte

**Intégration (2 NFRs) :**

- NFR16 : L'intégration OpenRouter supporte les erreurs et timeouts du fournisseur avec des messages d'erreur explicites pour l'utilisateur
- NFR17 : Le changement de modèle IA via OpenRouter ne nécessite aucun redéploiement

**Fiabilité (2 NFRs) :**

- NFR18 : La plateforme vise une disponibilité de 99% hors maintenance planifiée
- NFR19 : En cas d'erreur de génération IA, l'utilisateur peut relancer la génération sans perte de ses données d'entrée

### Additional Requirements

**Exigences Techniques (Architecture) :**

- **Starter Template / Brownfield** : Le projet est basé sur le monorepo Nexu existant (Turborepo + pnpm workspaces). Mise à jour des dépendances requise : Next.js → 16.1, NestJS → 11.1, Prisma → 7.2, Turborepo → 2.8, Shadcn/ui latest
- **Multi-tenancy** : Prisma client extensions avec tenant_id sur toutes les tables (sauf User et Tenant). Isolation logique au MVP
- **Authentification** : Auth.js v5 + Prisma adapter. Google OAuth + Credentials. JWT 15min access + 7j refresh token. Flow reviewer light (lien invitation → compte auto-Reviewer)
- **RBAC** : Guards NestJS avec décorateurs @Roles. 3 rôles MVP : Admin, PM, Reviewer. Middleware chaîné : Auth → Tenant → Roles
- **Chiffrement BYOK** : AES-256-GCM pour les clés API utilisateur. ENCRYPTION_KEY en env var. PLATFORM_API_KEY en env var
- **Streaming IA** : SSE via NestJS @Sse() + Observable. EventSource côté client. Timeout 60s, retry 3x backoff exponentiel
- **API Design** : REST + /api/v1/ prefix. ZodValidationPipe custom. @nestjs/swagger auto-généré. Format d'erreur standardisé { statusCode, error, message, details }
- **State Management** : TanStack Query v5 (server state) + Zustand (UI state uniquement)
- **Cache** : @repo/cache in-memory TTL au MVP. Redis prévu en V2
- **Error Handling** : tryCatchAsync + match via @repo/result. GlobalExceptionFilter NestJS. Error boundaries React
- **Rate Limiting** : @nestjs/throttler par IP + par user authentifié. Limites spécifiques pour les endpoints IA
- **Infrastructure** : Vercel (web) + Railway (api + PostgreSQL). 3 environnements (dev/staging/prod). CI/CD GitHub Actions
- **Email** : Resend (invitations, vérification email, notifications)
- **Monitoring** : @repo/logger (logs structurés JSON). Health checks /health et /ready. Vercel Analytics frontend
- **Schéma Prisma** : 7 entités principales (User, Tenant, Project, DocumentSection, Prompt, Invitation, QuotaUsage). Soft-delete pour RGPD. UUID v4 pour les IDs
- **Packages partagés** : @repo/types, @repo/ui, @repo/result, @repo/constants, @repo/cache, @repo/logger, @repo/utils, @repo/config
- **Patterns d'implémentation** : 28 points de conflit résolus, 9 directives obligatoires, 7 anti-patterns documentés

**Exigences UX :**

- **3 Layouts hybrides** : D1 Linear (dashboard dense), D3 Split View (création/génération), D6 Document-First (lecture/édition/review)
- **9 Composants custom** : ProjectRow, SplitViewLayout, DocumentSection, StreamingText, ProgressBadges, GuidedChat, PromptBlock, InputQualityMeter, InlineComment
- **Design System** : Shadcn/ui + Radix Primitives + Tailwind CSS + Framer Motion. Palette Slate + Indigo + Violet (IA)
- **Typographie double** : Inter (UI) + Serif (contenu documentaire) + JetBrains Mono (code/prompts)
- **Double mode d'input** : Mode libre (textarea) + Mode guidé (questions IA). Transition fluide sans perte de contexte
- **Regénération chirurgicale** : Par section, sans affecter les autres. Undo immédiat. Pas de dialog de confirmation
- **Command Palette** : Cmd+K avec fuzzy search (projets, actions, navigation)
- **Responsive** : Mobile-first. Bottom bar mobile, sidebar overlay tablet, sidebar fixe desktop. Création projet bloquée sur mobile
- **Feedback patterns** : Toast (3s, avec Undo), streaming progressif, inline feedback, skeleton loading
- **Empty states** : Dashboard = onboarding. Message encourageant + CTA pour chaque état vide
- **Accessibilité WCAG 2.1 AA** : aria-live pour streaming, focus management, skip link, prefers-reduced-motion, contraste 4.5:1, cibles 44px mobile
- **Raccourcis clavier** : Cmd+K (palette), Cmd+N (nouveau projet), Cmd+\ (sidebar), Escape (fermer overlay)

### FR Coverage Map

| FR   | Epic   | Description                                |
| ---- | ------ | ------------------------------------------ |
| FR1  | Epic 2 | Créer un projet en langage naturel         |
| FR2  | Epic 2 | Organiser/gérer projets depuis dashboard   |
| FR3  | Epic 2 | Suivre la maturité du projet               |
| FR4  | Epic 2 | Modifier un projet existant                |
| FR5  | Epic 2 | Supprimer un projet avec confirmation      |
| FR6  | Epic 2 | Admin : vue d'ensemble projets équipe      |
| FR7  | Epic 2 | Isolation par assignation                  |
| FR8  | Epic 3 | Générer documentation structurée           |
| FR9  | Epic 3 | Sections : vision, exigences, specs, stack |
| FR10 | Epic 3 | Éditer documentation générée               |
| FR11 | Epic 3 | Regénérer tout ou partie                   |
| FR12 | Epic 3 | Documentation consultable par les membres  |
| FR13 | Epic 4 | Générer prompts contextualisés             |
| FR14 | Epic 4 | Prompts exploitables dans Claude Code      |
| FR15 | Epic 4 | Copier les prompts                         |
| FR16 | Epic 4 | Éditer les prompts avant partage           |
| FR17 | Epic 1 | Inscription freemium                       |
| FR18 | Epic 1 | Connexion/déconnexion                      |
| FR19 | Epic 1 | Gestion profil et paramètres               |
| FR20 | Epic 1 | Configuration clé API BYOK                 |
| FR21 | Epic 1 | Clé API par défaut plateforme              |
| FR22 | Epic 5 | Admin : inviter des membres                |
| FR23 | Epic 5 | Admin : attribuer des rôles                |
| FR24 | Epic 5 | PM : inviter reviewer en lecture seule     |
| FR25 | Epic 5 | Reviewer : accès lecture seule             |
| FR26 | Epic 5 | Isolation données entre équipes            |
| FR27 | Epic 6 | Intégration OpenRouter                     |
| FR28 | Epic 6 | Choix du modèle IA                         |
| FR29 | Epic 6 | Quota global d'utilisation IA              |
| FR30 | Epic 6 | Admin : consulter utilisation IA           |
| FR31 | Epic 7 | RGPD : accès aux données                   |
| FR32 | Epic 7 | RGPD : suppression des données             |
| FR33 | Epic 7 | Export données projet                      |
| FR34 | Epic 7 | Politique de confidentialité               |
| FR35 | Epic 7 | Stockage sécurisé clés API                 |

## Epic List

### Epic 1: Fondation Projet & Authentification Utilisateur

Les utilisateurs peuvent s'inscrire, se connecter, et gérer leur compte sur une plateforme fonctionnelle. Inclut le setup brownfield monorepo Nexu, le schéma Prisma initial avec multi-tenancy, Auth.js v5 (Google OAuth + Credentials), gestion de profil, et configuration BYOK des clés API.
**FRs couverts :** FR17, FR18, FR19, FR20, FR21

### Epic 2: Création de Projets & Tableau de Bord

Le PM peut créer des projets en langage naturel, les organiser depuis un dashboard dense D1 Linear, suivre leur maturité, et gérer le cycle de vie complet (édition, suppression). Isolation par assignation et vue Admin d'ensemble.
**FRs couverts :** FR1, FR2, FR3, FR4, FR5, FR6, FR7

### Epic 3: Génération de Documentation IA

Le PM décrit son projet et l'IA génère une documentation structurée complète via OpenRouter avec streaming SSE. Double mode d'input (libre/guidé), édition inline, regénération chirurgicale par section, consultation par les membres assignés.
**FRs couverts :** FR8, FR9, FR10, FR11, FR12

### Epic 4: Génération de Prompts IA Contextualisés

Le PM génère des prompts IA exploitables dans Claude Code, basés sur la documentation du projet. Affichage en PromptBlock copiables, édition avant partage, copie en un clic avec feedback.
**FRs couverts :** FR13, FR14, FR15, FR16

### Epic 5: Gestion d'Équipe & Accès Reviewer

L'Admin gère son équipe (invitations, rôles), les PMs invitent des reviewers en lecture seule via lien unique, vue Document-First lecture seule pour reviewers, isolation des données entre équipes.
**FRs couverts :** FR22, FR23, FR24, FR25, FR26

### Epic 6: Configuration IA & Administration Plateforme

L'utilisateur configure son modèle IA via OpenRouter, la plateforme applique un quota global, et l'Admin supervise l'utilisation IA de son équipe.
**FRs couverts :** FR27, FR28, FR29, FR30

### Epic 7: Conformité RGPD & Gestion des Données

L'utilisateur exerce ses droits RGPD (accès, suppression, portabilité), la plateforme informe via politique de confidentialité, et les clés API sont stockées de manière sécurisée.
**FRs couverts :** FR31, FR32, FR33, FR34, FR35

## Epic 1: Fondation Projet & Authentification Utilisateur

Les utilisateurs peuvent s'inscrire, se connecter, et gérer leur compte sur une plateforme fonctionnelle. Inclut le setup brownfield monorepo Nexu, le schéma Prisma initial avec multi-tenancy, Auth.js v5 (Google OAuth + Credentials), gestion de profil, et configuration BYOK des clés API.

### Story 1.1: Setup Monorepo & Schéma de Données Initial

As a développeur,
I want un monorepo fonctionnel avec les dépendances à jour et le schéma de données initial,
So that toutes les stories suivantes peuvent être développées sur une base solide.

**Acceptance Criteria:**

**Given** le monorepo Nexu existant
**When** les dépendances sont mises à jour
**Then** Next.js 16.1, NestJS 11.1, Prisma 7.2, Turborepo 2.8 sont installés et fonctionnels
**And** `pnpm dev` lance les apps web et api sans erreur

**Given** le schéma Prisma est créé
**When** les migrations sont exécutées
**Then** les tables User (id UUID, email, name, passwordHash, image, createdAt, updatedAt, deletedAt), Tenant (id UUID, name, createdAt, updatedAt, deletedAt), et ApiKey (id UUID, userId, tenantId, encryptedKey, provider, isDefault, createdAt) existent dans PostgreSQL
**And** la relation User ↔ Tenant est établie (many-to-many via UserTenant avec role)

**Given** le multi-tenancy est configuré
**When** un service effectue une requête Prisma
**Then** le client extension injecte automatiquement le filtre tenant_id
**And** les requêtes sont isolées par tenant

**Given** les packages partagés sont configurés
**When** un import `@repo/types`, `@repo/result`, ou `@repo/constants` est utilisé
**Then** les types, le pattern tryCatchAsync/match, et les constantes sont disponibles dans apps/web et apps/api
**And** le build Turborepo compile tous les packages sans erreur

**Given** le CI GitHub Actions est configuré
**When** un push est effectué sur la branche dev
**Then** les étapes lint, typecheck, et build s'exécutent avec succès

### Story 1.2: Inscription Utilisateur & Vérification Email

As a visiteur,
I want m'inscrire avec Google ou email/mot de passe,
So that je peux accéder à la plateforme avec un compte gratuit.

**Acceptance Criteria:**

**Given** un visiteur non authentifié sur la page /register
**When** il clique sur "S'inscrire avec Google"
**Then** le flow OAuth Google s'exécute via Auth.js v5
**And** un compte User est créé avec les informations Google
**And** un Tenant par défaut est créé et associé à l'utilisateur avec le rôle Admin
**And** l'utilisateur est redirigé vers le dashboard

**Given** un visiteur non authentifié sur la page /register
**When** il saisit un email et un mot de passe valides et soumet le formulaire
**Then** un compte User est créé avec le mot de passe hashé
**And** un email de vérification est envoyé via Resend
**And** un message "Vérifiez votre email" est affiché

**Given** un utilisateur a reçu un email de vérification
**When** il clique sur le lien de vérification
**Then** son compte est marqué comme vérifié
**And** il est redirigé vers la page de connexion avec un message de succès

**Given** un visiteur saisit un email déjà utilisé
**When** il soumet le formulaire d'inscription
**Then** un message d'erreur "Cet email est déjà utilisé" est affiché
**And** aucun compte n'est créé

**Given** la page /register est affichée
**When** l'utilisateur navigue avec le clavier
**Then** tous les champs et boutons sont accessibles via Tab
**And** le focus est visible (ring Indigo 2px)
**And** le formulaire est soumissible via Enter

### Story 1.3: Connexion, Déconnexion & Gestion de Session

As a utilisateur inscrit,
I want me connecter et me déconnecter de la plateforme,
So that j'accède à mon espace de manière sécurisée.

**Acceptance Criteria:**

**Given** un utilisateur vérifié sur la page /login
**When** il clique sur "Se connecter avec Google"
**Then** le flow OAuth Google s'exécute
**And** un JWT access token (15min) et un refresh token (7j en DB) sont générés
**And** l'utilisateur est redirigé vers le dashboard

**Given** un utilisateur vérifié sur la page /login
**When** il saisit email et mot de passe corrects
**Then** un JWT access token (15min) et un refresh token (7j en DB) sont générés
**And** l'utilisateur est redirigé vers le dashboard

**Given** un utilisateur saisit un mot de passe incorrect
**When** il soumet le formulaire de connexion
**Then** un message d'erreur "Email ou mot de passe incorrect" est affiché
**And** aucune session n'est créée

**Given** un utilisateur authentifié
**When** son JWT access token expire après 15 minutes
**Then** le refresh token est utilisé automatiquement pour obtenir un nouveau access token
**And** l'utilisateur reste connecté sans interruption

**Given** un utilisateur authentifié
**When** il clique sur "Se déconnecter"
**Then** le refresh token est supprimé de la DB
**And** les tokens côté client sont supprimés
**And** l'utilisateur est redirigé vers /login

**Given** un utilisateur authentifié effectue une requête API
**When** le middleware NestJS intercepte la requête
**Then** le JWT est validé
**And** le tenant_id est extrait et injecté dans le contexte
**And** la chaîne Auth → Tenant est exécutée dans cet ordre

### Story 1.4: Gestion du Profil & Paramètres Utilisateur

As a utilisateur connecté,
I want gérer mon profil et mes paramètres de compte,
So that mes informations personnelles sont à jour.

**Acceptance Criteria:**

**Given** un utilisateur connecté accède à /settings
**When** la page se charge
**Then** le layout (app) avec sidebar minimale est affiché
**And** les informations actuelles (nom, email, avatar initiales) sont pré-remplies

**Given** un utilisateur modifie son nom sur la page /settings
**When** il sauvegarde les modifications
**Then** le nom est mis à jour en base de données
**And** un toast "Profil mis à jour" apparaît (3s)
**And** la sidebar reflète le nouveau nom

**Given** un utilisateur connecté via email/password
**When** il modifie son mot de passe (ancien + nouveau + confirmation)
**Then** l'ancien mot de passe est vérifié
**And** le nouveau mot de passe est hashé et sauvegardé
**And** les sessions existantes restent valides

**Given** un utilisateur saisit un ancien mot de passe incorrect
**When** il soumet le changement de mot de passe
**Then** un message d'erreur "Mot de passe actuel incorrect" est affiché
**And** le mot de passe n'est pas modifié

**Given** la page /settings
**When** elle est affichée sur mobile (< 768px)
**Then** le layout s'adapte sans sidebar (bottom bar)
**And** tous les champs et actions restent accessibles

### Story 1.5: Configuration BYOK Clé API & Clé Plateforme

As a utilisateur connecté,
I want configurer ma propre clé API OpenRouter ou utiliser la clé par défaut,
So that je peux utiliser la génération IA selon mes préférences.

**Acceptance Criteria:**

**Given** un utilisateur connecté accède à /settings/api-keys
**When** la page se charge
**Then** un indicateur montre la source active : "Clé plateforme (défaut)" ou "Votre clé personnelle"
**And** la clé plateforme n'est jamais affichée ni transmise côté client

**Given** un utilisateur saisit sa clé API OpenRouter personnelle
**When** il clique "Enregistrer"
**Then** la clé est chiffrée en AES-256-GCM avec ENCRYPTION_KEY côté serveur
**And** la clé chiffrée est stockée dans la table ApiKey
**And** un toast "Clé API enregistrée" apparaît
**And** la clé n'est plus jamais réaffichée en clair (affichage masqué "sk-...xxxx")

**Given** un utilisateur a configuré une clé BYOK
**When** il choisit de revenir à la clé plateforme
**Then** sa clé BYOK est supprimée de la base de données
**And** la source active repasse à "Clé plateforme (défaut)"

**Given** un utilisateur a configuré une clé BYOK
**When** l'API effectue un appel OpenRouter pour la génération IA
**Then** la clé BYOK est déchiffrée côté serveur uniquement au moment de l'appel
**And** la clé déchiffrée n'est jamais loggée ni retournée dans les réponses API

**Given** aucune clé BYOK n'est configurée pour un utilisateur
**When** l'API effectue un appel OpenRouter
**Then** la clé plateforme (PLATFORM_API_KEY depuis env var) est utilisée
**And** cette clé n'apparaît dans aucun log ni réponse API

## Epic 2: Création de Projets & Tableau de Bord

Le PM peut créer des projets en langage naturel, les organiser depuis un dashboard dense D1 Linear, suivre leur maturité, et gérer le cycle de vie complet (édition, suppression). Isolation par assignation et vue Admin d'ensemble.

### Story 2.1: Création de Projet avec Description en Langage Naturel

As a PM connecté,
I want créer un nouveau projet en décrivant mon idée en langage naturel,
So that je peux démarrer la structuration de mon projet rapidement.

**Acceptance Criteria:**

**Given** un PM connecté
**When** il clique sur "Nouveau projet" (CTA primaire sur le dashboard)
**Then** il est redirigé vers une page de création avec un champ nom de projet et un champ description (textarea expansible)

**Given** un PM sur la page de création
**When** il saisit un nom et une description (minimum 50 caractères) et clique "Créer le projet"
**Then** une entité Project est créée en base (id UUID, name, description, status "DRAFT", tenantId, createdById, createdAt, updatedAt, deletedAt)
**And** l'entité est associée au tenant de l'utilisateur courant via Prisma client extension
**And** le PM est redirigé vers la page du projet /project/[id]
**And** un toast "Projet créé" apparaît (3s)

**Given** un PM tente de créer un projet sans nom
**When** il soumet le formulaire
**Then** un message d'erreur "Le nom du projet est requis" apparaît sous le champ
**And** la validation est effectuée via Zod (schéma partagé @repo/types)

**Given** un PM crée un projet
**When** la requête API POST /api/v1/projects est envoyée
**Then** le guard RBAC vérifie que l'utilisateur a le rôle PM ou Admin
**And** le ResponseInterceptor retourne `{ data: { project } }`
**And** le temps de réponse est < 2s (NFR3)

### Story 2.2: Dashboard & Liste de Projets D1 Linear

As a utilisateur connecté,
I want voir et organiser mes projets depuis un tableau de bord dense,
So that j'ai une vue d'ensemble rapide de tous mes projets.

**Acceptance Criteria:**

**Given** un PM connecté accède à /dashboard
**When** la page se charge
**Then** le layout D1 Linear s'affiche : sidebar 240px (projets récents, favoris) + zone principale avec liste dense
**And** les projets sont affichés en composant ProjectRow : [Nom] [Badge statut] [Progression x/sections] [Date modif] [···]
**And** le chargement s'effectue en < 3s (NFR4) avec skeleton loading pendant le chargement

**Given** un PM a des projets
**When** le dashboard se charge
**Then** seuls les projets créés par le PM ou assignés au PM sont affichés (FR7)
**And** les projets des autres utilisateurs du même tenant ne sont pas visibles

**Given** un Admin connecté accède à /dashboard
**When** la page se charge
**Then** tous les projets de son tenant sont affichés (FR6)
**And** une colonne supplémentaire "Créateur" est visible

**Given** un nouvel utilisateur sans projets accède à /dashboard
**When** la page se charge
**Then** un empty state accueillant s'affiche : illustration + "Bienvenue ! Créez votre premier projet."
**And** un CTA "Créer mon premier projet" (primary, large) est centré

**Given** le dashboard est affiché sur mobile (< 768px)
**When** l'utilisateur consulte la liste
**Then** la sidebar est remplacée par une bottom bar (Dashboard, Projets, Nouveau, Settings)
**And** le ProjectRow s'adapte en mode minimal (nom + badge statut)

**Given** le dashboard est affiché
**When** l'utilisateur appuie sur Cmd+K
**Then** la command palette s'ouvre avec fuzzy search sur les noms de projets et les actions
**And** navigation flèches ↑↓, Enter pour sélectionner, Escape pour fermer

### Story 2.3: Suivi de Maturité & Filtrage du Dashboard

As a PM connecté,
I want suivre le niveau de maturité de chaque projet et filtrer ma liste,
So that je sais rapidement quels projets nécessitent mon attention.

**Acceptance Criteria:**

**Given** un projet existe avec un statut
**When** le dashboard affiche le projet
**Then** un badge de statut est visible : "Brouillon" (Slate), "En cours" (Amber), "Complet" (Emerald)
**And** un indicateur de progression montre les sections complètes vs totales (ex: "3/8")
**And** la couleur et l'icône du badge sont distinctes (pas uniquement la couleur — accessibilité)

**Given** le dashboard affiche plusieurs projets
**When** l'utilisateur clique sur les filtres par statut (Tous, Brouillon, En cours, Complet)
**Then** la liste est filtrée instantanément côté client
**And** le compteur de résultats se met à jour ("3 projets")
**And** les filtres actifs sont visibles sous forme de badges avec bouton ✕

**Given** le dashboard affiche des projets
**When** l'utilisateur clique sur un header de colonne (Nom, Date, Statut)
**Then** la liste est triée par cette colonne (ascendant/descendant)

**Given** le dashboard a un champ de recherche texte
**When** l'utilisateur tape dans le champ
**Then** la liste est filtrée en temps réel par nom de projet (fuzzy match côté client)
**And** les filtres statut et recherche sont combinables

**Given** des filtres sont actifs et aucun projet ne correspond
**When** le dashboard s'affiche
**Then** un message "Aucun projet ne correspond à vos filtres" apparaît
**And** un bouton "Réinitialiser les filtres" (ghost) est proposé

### Story 2.4: Édition de Projet & Navigation

As a PM connecté,
I want modifier les informations d'un projet existant et naviguer efficacement,
So that mes projets restent à jour et je trouve rapidement ce que je cherche.

**Acceptance Criteria:**

**Given** un PM accède à /project/[id]
**When** la page se charge
**Then** l'en-tête du projet affiche le nom et la description
**And** un breadcrumb "Dashboard > [Nom du projet]" est visible
**And** la sidebar montre les projets récents avec le projet actif en surbrillance (Primary-subtle + bordure gauche)

**Given** un PM clique sur le nom du projet dans l'en-tête
**When** le nom devient éditable (inline editing)
**Then** le PM peut modifier le nom et sauvegarder via Enter ou clic extérieur
**And** la sauvegarde est optimistic UI (mise à jour immédiate, rollback si erreur)
**And** un toast "Projet mis à jour" apparaît

**Given** un PM clique sur "Modifier la description"
**When** la description devient une textarea inline éditable
**Then** le PM peut modifier et sauvegarder
**And** la validation Zod vérifie les contraintes (nom requis, description min 10 chars)

**Given** un PM modifie un projet via l'API PUT /api/v1/projects/:projectId
**When** la requête est envoyée
**Then** le guard RBAC vérifie que l'utilisateur est le créateur ou Admin
**And** le Prisma client extension vérifie l'appartenance au tenant
**And** le cache TanStack Query est invalidé pour ['project', projectId]

**Given** la sidebar est affichée
**When** l'utilisateur utilise Cmd+\
**Then** la sidebar se collapse/expand
**And** le raccourci Cmd+N ouvre la page de création de projet

### Story 2.5: Suppression de Projet avec Confirmation

As a PM connecté,
I want supprimer un projet dont je n'ai plus besoin,
So that mon espace reste organisé et pertinent.

**Acceptance Criteria:**

**Given** un PM clique sur "···" puis "Supprimer" sur un ProjectRow ou dans la page projet
**When** le menu contextuel est activé
**Then** un Dialog de confirmation s'affiche : "Supprimer [nom du projet] ?" avec description "Cette action est irréversible. Toute la documentation et les prompts seront supprimés."
**And** deux boutons : "Annuler" (secondary) et "Supprimer" (destructive)

**Given** le PM confirme la suppression
**When** il clique "Supprimer"
**Then** le projet est soft-deleted en base (deletedAt = now)
**And** le projet disparaît du dashboard
**And** un toast "Projet supprimé" avec bouton "Annuler" apparaît (3s)
**And** si l'utilisateur clique "Annuler" dans le toast, le soft-delete est reversé (deletedAt = null)

**Given** le PM annule la suppression
**When** il clique "Annuler" dans le dialog
**Then** le dialog se ferme
**And** aucune modification n'est effectuée

**Given** un utilisateur avec le rôle Reviewer
**When** il tente de supprimer un projet via l'API DELETE /api/v1/projects/:projectId
**Then** le guard RBAC retourne une erreur 403
**And** le projet n'est pas modifié

**Given** le dialog de suppression est ouvert
**When** l'utilisateur appuie sur Escape
**Then** le dialog se ferme sans action
**And** le focus retourne à l'élément qui a ouvert le dialog

## Epic 3: Génération de Documentation IA

Le PM décrit son projet et l'IA génère une documentation structurée complète via OpenRouter avec streaming SSE. Double mode d'input (libre/guidé), édition inline, regénération chirurgicale par section, consultation par les membres assignés.

### Story 3.1: Service OpenRouter & Streaming SSE Backend

As a PM connecté,
I want que la plateforme puisse appeler OpenRouter et streamer les réponses en temps réel,
So that la génération IA est rapide, visible progressivement, et exploite le modèle choisi.

**Acceptance Criteria:**

**Given** un appel de génération IA est déclenché côté serveur
**When** le service OpenRouter envoie la requête au modèle configuré (clé BYOK ou clé plateforme)
**Then** la réponse est streamée via SSE (NestJS @Sse() + Observable)
**And** chaque chunk est transmis au client en temps réel
**And** le timeout est fixé à 60s avec retry 3x en backoff exponentiel (NFR16)

**Given** la génération complète un document structuré
**When** le stream se termine
**Then** les sections générées (vision produit, exigences fonctionnelles, spécifications techniques, stack recommandée — FR9) sont persistées en base dans la table DocumentSection (id UUID, projectId, tenantId, type, title, content, order, createdAt, updatedAt, deletedAt)
**And** le statut du projet passe à "EN_COURS"

**Given** le fournisseur OpenRouter retourne une erreur (timeout, rate limit, clé invalide)
**When** l'erreur est détectée côté serveur
**Then** un message d'erreur explicite est retourné au client (NFR16) : "Erreur de génération IA : [raison]"
**And** les données d'entrée de l'utilisateur sont préservées (NFR19)
**And** un bouton "Réessayer" est disponible côté client

**Given** un utilisateur avec une clé BYOK invalide
**When** la génération est tentée
**Then** l'erreur "Clé API invalide. Vérifiez votre clé dans Paramètres." est affichée
**And** la clé plateforme n'est PAS utilisée en fallback automatique

**Given** le endpoint POST /api/v1/projects/:projectId/generate est appelé
**When** le guard RBAC vérifie les permissions
**Then** seuls les rôles PM et Admin peuvent déclencher la génération
**And** le Prisma client extension vérifie l'appartenance au tenant
**And** le rate limiter IA est appliqué

### Story 3.2: Split View & Génération Frontend avec Streaming

As a PM connecté,
I want décrire mon projet et voir la documentation se générer en temps réel dans une vue splitée,
So that je peux suivre la progression et avoir un aperçu immédiat du résultat.

**Acceptance Criteria:**

**Given** un PM accède à la page de génération /project/[id]/generate
**When** la page se charge
**Then** le layout D3 Split View s'affiche : panneau gauche (input — 40%) + panneau droit (output streaming — 60%)
**And** le composant SplitViewLayout est responsive avec redimensionnement via drag handle

**Given** le PM a déjà saisi une description projet (Story 2.1)
**When** la page de génération se charge
**Then** la description existante est pré-remplie dans le panneau gauche (mode libre — textarea expansible)
**And** un bouton "Générer la documentation" (primary, large) est visible

**Given** le PM clique "Générer la documentation"
**When** la génération démarre
**Then** le panneau droit affiche le composant StreamingText avec le texte qui apparaît progressivement
**And** un indicateur de progression montre les sections générées (ProgressBadges)
**And** le bouton "Générer" est remplacé par "Génération en cours..." (disabled, avec spinner)
**And** le temps total est < 30s pour un document complet (NFR1)

**Given** la génération est en cours
**When** le stream termine une section
**Then** la section est rendue en DocumentSection avec titre, contenu formaté markdown, et badge "Nouveau"
**And** la navigation par sections se met à jour dans un mini-sommaire

**Given** la génération est terminée
**When** toutes les sections sont reçues
**Then** le bouton redevient "Regénérer la documentation"
**And** un toast "Documentation générée avec succès" apparaît
**And** le statut projet passe à "EN_COURS" et le dashboard reflète la progression

**Given** le Split View est affiché sur tablette (768px-1024px)
**When** l'écran est trop étroit pour deux panneaux
**Then** les panneaux passent en mode stacked (vertical) avec tabs "Input" / "Documentation"

### Story 3.3: Mode Guidé Conversationnel

As a PM connecté,
I want être guidé par des questions IA pour décrire mon projet,
So that je peux générer une documentation complète même sans savoir structurer mes idées.

**Acceptance Criteria:**

**Given** un PM est sur la page de génération /project/[id]/generate
**When** il clique sur "Mode guidé" (toggle au-dessus de la zone d'input)
**Then** le panneau gauche bascule du textarea libre vers le composant GuidedChat
**And** la première question IA apparaît : "Décrivez le problème que votre projet résout"
**And** la transition est fluide (Framer Motion fade) sans perte du contenu déjà saisi

**Given** le mode guidé est actif
**When** le PM répond à une question et envoie sa réponse
**Then** la réponse est affichée dans le fil conversationnel (bulle utilisateur)
**And** la question suivante apparaît après un court délai (300ms) basée sur le contexte cumulé
**And** un indicateur montre la progression (ex: "Étape 3/6")

**Given** le PM a répondu à toutes les questions du mode guidé
**When** la dernière réponse est validée
**Then** un résumé structuré de toutes les réponses est affiché
**And** un bouton "Générer à partir de ces réponses" est proposé
**And** le PM peut encore éditer ses réponses avant de générer

**Given** le PM est en mode guidé et veut revenir au mode libre
**When** il clique sur "Mode libre" (toggle)
**Then** les réponses du mode guidé sont consolidées dans le textarea libre
**And** le PM peut éditer librement le texte consolidé
**And** aucune donnée n'est perdue lors du switch

**Given** le PM clique "Générer à partir de ces réponses"
**When** la génération est lancée
**Then** le contexte cumulé du mode guidé est envoyé au service OpenRouter (Story 3.1)
**And** le streaming s'affiche dans le panneau droit (Story 3.2)
**And** le comportement est identique au mode libre

### Story 3.4: Édition Inline de la Documentation Générée

As a PM connecté,
I want éditer directement la documentation générée par l'IA,
So that je peux affiner et corriger le contenu sans tout regénérer.

**Acceptance Criteria:**

**Given** un PM a de la documentation générée pour son projet
**When** il accède à /project/[id]/docs
**Then** le layout D6 Document-First s'affiche : sommaire latéral gauche + contenu documentaire central (max-width 768px, centré)
**And** chaque section est rendue en composant DocumentSection avec titre et contenu
**And** la documentation est consultable en mode lecture par défaut

**Given** un PM clique sur une section de documentation
**When** la section est activée
**Then** elle bascule en mode édition inline (ContentEditable ou textarea intégrée)
**And** une barre d'outils contextuelle apparaît (gras, italique, listes, code)
**And** le PM peut modifier le contenu librement

**Given** un PM modifie le contenu d'une section
**When** il clique hors de la section ou appuie sur Escape
**Then** les modifications sont sauvegardées automatiquement (autosave debounce 1s)
**And** un indicateur "Sauvegardé" discret apparaît brièvement
**And** la table DocumentSection est mise à jour en base
**And** le cache TanStack Query est invalidé pour ['project', projectId, 'docs']

**Given** un PM modifie une section et fait une erreur
**When** il utilise Ctrl+Z
**Then** l'undo fonctionne dans l'éditeur inline (historique local)
**And** les modifications non sauvegardées sont indiquées par un point bleu sur la section (FR10)

**Given** un membre assigné au projet avec le rôle Reviewer
**When** il accède à /project/[id]/docs
**Then** la documentation est affichée en mode lecture seule (FR12)
**And** aucun bouton d'édition n'est visible
**And** le composant InlineComment est disponible pour laisser des commentaires

### Story 3.5: Regénération Chirurgicale par Section

As a PM connecté,
I want regénérer une section spécifique de la documentation sans toucher aux autres,
So that je peux améliorer une partie tout en conservant mes modifications sur le reste.

**Acceptance Criteria:**

**Given** un PM consulte la documentation générée en mode édition
**When** il survole une section
**Then** un bouton "Regénérer" (icône ↻) apparaît en haut à droite de la section
**And** le bouton est discret (opacité 0.6 → 1 au hover)

**Given** un PM clique sur "Regénérer" pour une section
**When** la regénération est déclenchée
**Then** SEULE la section ciblée est regénérée via OpenRouter (FR11)
**And** les autres sections restent intactes et non affectées
**And** le streaming s'affiche dans la section concernée (remplacement progressif)
**And** aucun dialog de confirmation n'est affiché (regénération chirurgicale)

**Given** la regénération d'une section est en cours
**When** le stream est actif
**Then** l'ancienne version est conservée en mémoire côté client
**And** un bouton "Annuler et restaurer" apparaît pendant le streaming
**And** le reste du document reste interactif

**Given** la regénération d'une section est terminée
**When** le nouveau contenu est affiché
**Then** un toast discret "Section regénérée" apparaît
**And** un bouton "Undo" dans le toast permet de restaurer l'ancienne version (3s)
**And** la section mise à jour est persistée en base DocumentSection

**Given** un PM clique "Undo" après une regénération
**When** le restore est déclenché
**Then** l'ancienne version est restaurée immédiatement
**And** la base de données est mise à jour avec l'ancienne version
**And** un toast "Section restaurée" confirme l'action

**Given** un PM clique "Regénérer la documentation" (bouton global)
**When** la regénération complète est lancée
**Then** toutes les sections sont regénérées via un nouveau stream complet
**And** un avertissement "Toutes vos modifications manuelles seront remplacées. Continuer ?" s'affiche
**And** le PM doit confirmer avant la regénération complète

## Epic 4: Génération de Prompts IA Contextualisés

Le PM génère des prompts IA exploitables dans Claude Code, basés sur la documentation du projet. Affichage en PromptBlock copiables, édition avant partage, copie en un clic avec feedback.

### Story 4.1: Génération de Prompts Contextualisés depuis la Documentation

As a PM connecté,
I want générer des prompts IA basés sur la documentation de mon projet,
So that j'obtiens des instructions exploitables directement dans Claude Code ou d'autres outils IA.

**Acceptance Criteria:**

**Given** un PM a un projet avec de la documentation générée (au moins une section complète)
**When** il accède à /project/[id]/prompts
**Then** le layout D3 Split View s'affiche : panneau gauche (résumé documentation + options) + panneau droit (prompts générés)
**And** un bouton "Générer les prompts" (primary, large) est visible

**Given** le PM clique "Générer les prompts"
**When** la génération est lancée
**Then** le backend compile le contexte complet du projet (toutes les sections DocumentSection) et l'envoie au service OpenRouter
**And** les prompts sont générés en streaming SSE (réutilisation du service Story 3.1)
**And** les entités Prompt sont créées en base (id UUID, projectId, tenantId, title, content, type, order, createdAt, updatedAt, deletedAt)
**And** le temps de génération est < 30s (NFR2)

**Given** la génération de prompts est terminée
**When** les prompts sont reçus
**Then** chaque prompt est structuré avec un titre descriptif et un contenu exploitable (FR14)
**And** les prompts couvrent les aspects clés du projet : architecture, fonctionnalités, contraintes techniques, stack
**And** un toast "Prompts générés avec succès" apparaît

**Given** un PM n'a aucune documentation générée pour son projet
**When** il accède à /project/[id]/prompts
**Then** un empty state s'affiche : "Générez d'abord la documentation de votre projet"
**And** un CTA "Aller à la génération" redirige vers /project/[id]/generate

**Given** le endpoint POST /api/v1/projects/:projectId/prompts/generate est appelé
**When** le guard RBAC vérifie les permissions
**Then** seuls les rôles PM et Admin peuvent déclencher la génération
**And** le Prisma client extension vérifie l'appartenance au tenant
**And** le rate limiter IA est appliqué

### Story 4.2: Affichage PromptBlock & Copie en Un Clic

As a PM connecté,
I want voir mes prompts dans des blocs formatés et les copier facilement,
So that je peux les utiliser immédiatement dans Claude Code ou d'autres outils.

**Acceptance Criteria:**

**Given** des prompts ont été générés pour un projet
**When** la page /project/[id]/prompts affiche les résultats
**Then** chaque prompt est rendu en composant PromptBlock : fond code (Slate-900), typographie JetBrains Mono, titre en haut, contenu formaté
**And** les prompts sont affichés dans l'ordre de génération (order)
**And** chaque PromptBlock a un bouton "Copier" (icône clipboard) en haut à droite

**Given** un PM clique sur "Copier" sur un PromptBlock
**When** le contenu est copié dans le presse-papier
**Then** l'icône change brièvement en checkmark (✓) pendant 2s
**And** un toast "Prompt copié !" apparaît (3s)
**And** le contenu copié est le texte brut du prompt, prêt à coller dans Claude Code (FR15)

**Given** plusieurs prompts sont affichés
**When** le PM clique sur "Copier tout" (bouton en haut de la liste)
**Then** tous les prompts sont concaténés (séparés par `---`) et copiés dans le presse-papier
**And** un toast "Tous les prompts copiés !" apparaît

**Given** la page prompts est affichée sur mobile (< 768px)
**When** l'utilisateur consulte les prompts
**Then** les PromptBlock occupent toute la largeur
**And** le texte est scrollable horizontalement si nécessaire
**And** les boutons "Copier" restent accessibles (taille cible 44px — accessibilité mobile)

**Given** un utilisateur navigue les PromptBlock au clavier
**When** il utilise Tab pour naviguer entre les blocs
**Then** chaque PromptBlock est focusable
**And** Enter sur un bloc focused copie le contenu
**And** le focus ring est visible (Indigo 2px)

### Story 4.3: Édition des Prompts Avant Partage

As a PM connecté,
I want éditer les prompts générés par l'IA avant de les partager,
So that je peux ajuster le contenu à mes besoins spécifiques.

**Acceptance Criteria:**

**Given** un PM visualise un PromptBlock
**When** il clique sur le bouton "Éditer" (icône crayon) du bloc
**Then** le contenu du prompt bascule en mode édition (textarea monospace, fond légèrement plus clair)
**And** le titre du prompt est également éditable (inline input)
**And** le curseur est placé à la fin du contenu

**Given** un PM modifie le contenu d'un prompt
**When** il clique hors du bloc ou appuie sur Escape
**Then** les modifications sont sauvegardées automatiquement (autosave debounce 1s)
**And** la table Prompt est mise à jour en base via PUT /api/v1/projects/:projectId/prompts/:promptId
**And** un indicateur "Sauvegardé" discret apparaît brièvement (FR16)

**Given** un PM édite un prompt et fait une erreur
**When** il utilise Ctrl+Z
**Then** l'undo fonctionne dans la textarea (historique local)
**And** les modifications non sauvegardées sont indiquées par un point bleu sur le bloc

**Given** un PM veut réordonner les prompts
**When** il drag & drop un PromptBlock vers une nouvelle position
**Then** l'ordre est mis à jour visuellement en temps réel
**And** les champs order des Prompt concernés sont mis à jour en base
**And** l'animation de réordonnement est fluide (Framer Motion)

**Given** un PM édite un prompt via l'API
**When** la requête PUT /api/v1/projects/:projectId/prompts/:promptId est envoyée
**Then** le guard RBAC vérifie que l'utilisateur est PM ou Admin
**And** le Prisma client extension vérifie l'appartenance au tenant
**And** le cache TanStack Query est invalidé pour ['project', projectId, 'prompts']

### Story 4.4: Regénération & Consultation des Prompts

As a PM connecté,
I want regénérer un prompt individuel ou tous les prompts,
So that je peux obtenir de meilleures versions sans repartir de zéro.

**Acceptance Criteria:**

**Given** un PM visualise un PromptBlock
**When** il clique sur "Regénérer" (icône ↻) sur un bloc spécifique
**Then** SEUL ce prompt est regénéré via OpenRouter avec le contexte du projet
**And** le streaming remplace progressivement le contenu du bloc
**And** aucun dialog de confirmation (regénération individuelle)
**And** les autres prompts restent intacts

**Given** la regénération d'un prompt est terminée
**When** le nouveau contenu est affiché
**Then** un toast "Prompt regénéré" apparaît avec bouton "Undo" (3s)
**And** cliquer "Undo" restaure l'ancienne version
**And** la table Prompt est mise à jour en base

**Given** un PM clique "Regénérer tous les prompts" (bouton global)
**When** la regénération complète est lancée
**Then** un avertissement "Toutes vos modifications manuelles seront remplacées. Continuer ?" s'affiche
**And** après confirmation, tous les prompts sont regénérés via un nouveau stream
**And** les anciens prompts sont remplacés en base

**Given** un membre assigné avec le rôle Reviewer
**When** il accède à /project/[id]/prompts
**Then** les prompts sont affichés en mode lecture seule (PromptBlock sans boutons Éditer/Regénérer)
**And** le bouton "Copier" reste disponible (FR15)
**And** le bouton "Copier tout" reste disponible

**Given** un PM accède aux prompts d'un projet d'un autre tenant
**When** la requête API GET /api/v1/projects/:projectId/prompts est envoyée
**Then** le Prisma client extension filtre par tenant_id
**And** une erreur 404 est retournée si le projet n'appartient pas au tenant

## Epic 5: Gestion d'Équipe & Accès Reviewer

L'Admin gère son équipe (invitations, rôles), les PMs invitent des reviewers en lecture seule via lien unique, vue Document-First lecture seule pour reviewers, isolation des données entre équipes.

### Story 5.1: Invitation de Membres dans l'Équipe

As a Admin connecté,
I want inviter des membres dans mon équipe par email,
So that mon équipe peut collaborer sur les projets de notre organisation.

**Acceptance Criteria:**

**Given** un Admin accède à /settings/team
**When** la page se charge
**Then** la liste des membres actuels est affichée (nom, email, rôle, date d'ajout)
**And** un bouton "Inviter un membre" (primary) est visible en haut de la liste
**And** les invitations en attente sont affichées dans une section séparée avec leur statut

**Given** un Admin clique "Inviter un membre"
**When** un formulaire modal s'ouvre
**Then** les champs email et rôle (select : PM, Reviewer) sont affichés
**And** la validation Zod vérifie le format email
**And** le rôle Admin n'est pas proposé dans le select (attribution manuelle séparée)

**Given** un Admin soumet une invitation valide
**When** la requête POST /api/v1/invitations est envoyée
**Then** une entité Invitation est créée en base (id UUID, tenantId, email, role, status "PENDING", token UUID unique, expiresAt +7j, invitedById, createdAt)
**And** un email d'invitation est envoyé via Resend avec un lien contenant le token
**And** un toast "Invitation envoyée à [email]" apparaît
**And** l'invitation apparaît dans la section "En attente"

**Given** un destinataire avec un compte existant clique sur le lien d'invitation
**When** il arrive sur /invite/[token]
**Then** s'il est connecté, il est directement rattaché au tenant avec le rôle spécifié
**And** l'Invitation passe en status "ACCEPTED"
**And** il est redirigé vers le dashboard du nouveau tenant

**Given** un destinataire sans compte clique sur le lien d'invitation
**When** il arrive sur /invite/[token]
**Then** il est redirigé vers /register avec le token pré-rempli
**And** après inscription, il est automatiquement rattaché au tenant avec le rôle spécifié
**And** l'Invitation passe en status "ACCEPTED"

**Given** un Admin invite un email déjà membre du tenant
**When** il soumet le formulaire
**Then** un message d'erreur "Cet utilisateur est déjà membre de votre équipe" est affiché
**And** aucune invitation n'est créée

### Story 5.2: Attribution & Gestion des Rôles

As a Admin connecté,
I want gérer les rôles des membres de mon équipe,
So that chaque personne a les permissions appropriées à son rôle.

**Acceptance Criteria:**

**Given** un Admin consulte la page /settings/team
**When** il voit la liste des membres
**Then** chaque membre affiche : avatar (initiales), nom, email, badge rôle (Admin/PM/Reviewer), date d'ajout
**And** un menu "···" est disponible sur chaque ligne (sauf pour l'Admin courant)

**Given** un Admin clique "···" puis "Modifier le rôle" sur un membre
**When** le select de rôle s'ouvre
**Then** les options Admin, PM, Reviewer sont proposées
**And** le rôle actuel est pré-sélectionné

**Given** un Admin modifie le rôle d'un membre
**When** il sélectionne un nouveau rôle et confirme
**Then** la requête PATCH /api/v1/tenants/members/:userId est envoyée
**And** le rôle est mis à jour dans la table UserTenant
**And** un toast "Rôle de [nom] mis à jour : [nouveau rôle]" apparaît
**And** les permissions du membre sont immédiatement mises à jour (FR23)

**Given** un Admin tente de rétrograder le dernier Admin du tenant
**When** il modifie son propre rôle ou celui du dernier Admin
**Then** un message d'erreur "Impossible : au moins un Admin doit exister dans l'équipe" est affiché
**And** le rôle n'est pas modifié

**Given** un Admin clique "···" puis "Retirer de l'équipe" sur un membre
**When** un dialog de confirmation s'affiche
**Then** après confirmation, le lien UserTenant est supprimé (soft-delete)
**And** le membre perd l'accès à tous les projets du tenant
**And** un toast "Membre retiré de l'équipe" apparaît

### Story 5.3: Invitation Reviewer Externe par le PM

As a PM connecté,
I want inviter un reviewer externe en lecture seule sur un projet spécifique,
So that je peux obtenir des retours sans donner accès à l'ensemble de l'équipe.

**Acceptance Criteria:**

**Given** un PM accède à la page d'un projet /project/[id]
**When** il clique sur "Inviter un reviewer" dans le menu projet
**Then** un formulaire modal s'ouvre avec un champ email
**And** le rôle est pré-fixé à "Reviewer" (non modifiable)
**And** le scope est limité à ce projet uniquement

**Given** un PM soumet une invitation reviewer
**When** la requête POST /api/v1/projects/:projectId/invitations est envoyée
**Then** une Invitation est créée avec role "REVIEWER" et projectId associé
**And** un email est envoyé via Resend avec un lien d'invitation spécifique au projet
**And** le lien contient un token unique avec expiration 7 jours (FR24)

**Given** un reviewer externe clique sur le lien d'invitation projet
**When** il arrive sur /invite/project/[token]
**Then** s'il n'a pas de compte, un flow d'inscription simplifié est proposé (email pré-rempli, mot de passe uniquement)
**And** après inscription, un compte Reviewer est créé et rattaché au tenant avec accès UNIQUEMENT au projet invité
**And** il est redirigé vers /project/[id]/docs en mode lecture seule

**Given** un reviewer est déjà membre du tenant avec un autre rôle
**When** le PM l'invite comme reviewer sur un projet
**Then** l'invitation est créée comme un accès projet supplémentaire
**And** le rôle global de l'utilisateur n'est PAS modifié
**And** l'accès au projet est ajouté

**Given** un PM consulte la liste des reviewers d'un projet
**When** il accède à la section "Reviewers" dans les paramètres du projet
**Then** la liste des reviewers invités est affichée (nom, email, date d'invitation, statut)
**And** un bouton "Révoquer l'accès" est disponible pour chaque reviewer

### Story 5.4: Vue Lecture Seule pour Reviewer

As a Reviewer connecté,
I want consulter la documentation et les prompts des projets auxquels je suis invité,
So that je peux donner mon avis sans risquer de modifier le contenu.

**Acceptance Criteria:**

**Given** un Reviewer connecté accède à /dashboard
**When** la page se charge
**Then** seuls les projets auxquels il est explicitement invité sont affichés (FR25)
**And** aucun bouton "Créer un projet" n'est visible
**And** le ProjectRow n'affiche pas de menu "···" (pas de suppression/édition)

**Given** un Reviewer accède à /project/[id]/docs
**When** la page se charge
**Then** le layout D6 Document-First s'affiche en mode lecture seule
**And** les sections DocumentSection sont affichées sans boutons d'édition ni de regénération
**And** le contenu est consultable et scrollable normalement

**Given** un Reviewer consulte une section de documentation
**When** il veut laisser un commentaire
**Then** le composant InlineComment est disponible : sélection de texte → bulle "Commenter"
**And** le commentaire est associé à la section et visible par le PM et l'Admin
**And** un badge compteur de commentaires apparaît sur la section

**Given** un Reviewer accède à /project/[id]/prompts
**When** la page se charge
**Then** les PromptBlock sont affichés en lecture seule (pas d'édition, pas de regénération)
**And** les boutons "Copier" et "Copier tout" restent disponibles (FR15)

**Given** un Reviewer tente d'accéder à un projet non invité via l'URL
**When** la requête API est envoyée
**Then** le guard RBAC vérifie l'assignation au projet
**And** une erreur 403 "Accès non autorisé" est retournée
**And** l'utilisateur est redirigé vers /dashboard

**Given** un Reviewer tente d'appeler un endpoint de modification (PUT, POST generate, DELETE)
**When** la requête API est interceptée
**Then** le guard RBAC retourne une erreur 403
**And** aucune modification n'est effectuée

### Story 5.5: Isolation des Données entre Équipes

As a Admin,
I want que les données de mon équipe soient totalement isolées des autres équipes,
So that la confidentialité et la sécurité des projets sont garanties.

**Acceptance Criteria:**

**Given** un utilisateur du Tenant A effectue une requête API
**When** le middleware Tenant intercepte la requête
**Then** le tenant_id est extrait du JWT et injecté dans le Prisma client extension
**And** TOUTES les requêtes Prisma sont automatiquement filtrées par ce tenant_id (FR26)
**And** aucune donnée du Tenant B n'est accessible

**Given** un utilisateur du Tenant A connaît l'UUID d'un projet du Tenant B
**When** il tente d'accéder à /project/[id-tenant-b] via l'URL
**Then** le Prisma client extension filtre par tenant_id
**And** le projet n'est pas trouvé (erreur 404, pas 403 — pour ne pas révéler l'existence)
**And** aucune information du Tenant B n'est exposée

**Given** un utilisateur du Tenant A tente de manipuler une requête API avec un tenantId différent
**When** la requête est envoyée avec un body contenant tenantId du Tenant B
**Then** le middleware ignore le tenantId du body
**And** le tenant_id du JWT est TOUJOURS utilisé comme source de vérité
**And** la requête est exécutée dans le contexte du Tenant A uniquement

**Given** les endpoints existants (Projects, DocumentSections, Prompts, Invitations)
**When** un audit de sécurité est effectué
**Then** TOUS les endpoints utilisent le Prisma client extension avec tenant_id
**And** aucun endpoint ne permet un accès cross-tenant
**And** les requêtes de listing ne retournent jamais de données d'autres tenants

**Given** un utilisateur appartient à plusieurs tenants (cas futur)
**When** il se connecte et sélectionne un tenant actif
**Then** seules les données du tenant actif sont accessibles
**And** le switch de tenant nécessite un changement de contexte explicite

## Epic 6: Configuration IA & Administration Plateforme

L'utilisateur configure son modèle IA via OpenRouter, la plateforme applique un quota global, et l'Admin supervise l'utilisation IA de son équipe.

### Story 6.1: Sélection du Modèle IA via OpenRouter

As a utilisateur connecté,
I want choisir le modèle IA à utiliser pour mes générations,
So that je peux adapter la qualité et le coût de la génération à mes besoins.

**Acceptance Criteria:**

**Given** un utilisateur accède à /settings/ai
**When** la page se charge
**Then** la section "Modèle IA" affiche le modèle actuellement sélectionné (ou "Défaut plateforme" si aucun choix)
**And** un select liste les modèles disponibles via OpenRouter (FR28)
**And** chaque modèle affiche : nom, fournisseur, indicateur de coût relatif (€/€€/€€€)

**Given** le backend récupère la liste des modèles
**When** le endpoint GET /api/v1/ai/models est appelé
**Then** la liste est récupérée depuis l'API OpenRouter (ou depuis le cache @repo/cache si < TTL)
**And** seuls les modèles compatibles chat/completion sont retournés
**And** le résultat est mis en cache in-memory avec TTL de 1h (FR27)

**Given** un utilisateur sélectionne un nouveau modèle
**When** il confirme son choix
**Then** la préférence est sauvegardée dans le profil utilisateur (champ preferredModel)
**And** un toast "Modèle mis à jour : [nom du modèle]" apparaît
**And** les prochaines générations utiliseront ce modèle

**Given** un utilisateur n'a pas sélectionné de modèle
**When** une génération IA est lancée
**Then** le modèle par défaut de la plateforme est utilisé (configuré en env var PLATFORM_DEFAULT_MODEL)
**And** aucun message d'erreur n'apparaît

**Given** le modèle sélectionné par l'utilisateur n'est plus disponible sur OpenRouter
**When** une génération est lancée
**Then** un message d'erreur "Le modèle sélectionné n'est plus disponible. Veuillez en choisir un autre." est affiché
**And** le modèle par défaut n'est PAS utilisé en fallback automatique
**And** l'utilisateur est redirigé vers /settings/ai

**Given** la configuration du modèle est modifiée
**When** le changement est sauvegardé
**Then** aucun redéploiement n'est nécessaire (NFR17)
**And** le changement est effectif immédiatement pour les prochaines requêtes

### Story 6.2: Quota Global d'Utilisation IA

As a utilisateur connecté,
I want voir ma consommation IA et être informé quand j'atteins ma limite,
So that je gère mon utilisation de manière responsable.

**Acceptance Criteria:**

**Given** un utilisateur effectue un appel de génération IA (documentation ou prompts)
**When** le service OpenRouter retourne la réponse avec les métadonnées de tokens
**Then** la consommation est enregistrée dans la table QuotaUsage (id UUID, userId, tenantId, tokensUsed, periodStart premier jour du mois, periodEnd dernier jour du mois, createdAt)
**And** le compteur tokensUsed est incrémenté avec le nombre de tokens input + output (FR29)

**Given** un utilisateur accède à /settings/ai
**When** la section "Utilisation" se charge
**Then** une barre de progression affiche : tokens utilisés / quota mensuel
**And** le pourcentage de consommation est affiché (ex: "12 450 / 50 000 tokens — 24.9%")
**And** la date de réinitialisation du quota est indiquée ("Réinitialisation le 1er mars")

**Given** un utilisateur a consommé 80% de son quota
**When** il lance une génération
**Then** un avertissement discret apparaît : "Attention : vous avez utilisé 80% de votre quota mensuel"
**And** la génération s'exécute normalement

**Given** un utilisateur a atteint 100% de son quota mensuel
**When** il tente de lancer une génération
**Then** la génération est bloquée
**And** un message explicite s'affiche : "Quota mensuel atteint. Votre quota sera réinitialisé le [date]. Configurez votre propre clé API pour un usage illimité."
**And** un lien vers /settings/api-keys est proposé

**Given** un utilisateur a une clé BYOK configurée
**When** il effectue des générations
**Then** les tokens sont comptabilisés dans QuotaUsage (pour le suivi)
**And** le quota n'est PAS appliqué comme limite bloquante (usage illimité avec BYOK)
**And** la barre de consommation affiche "Usage illimité (clé personnelle)"

**Given** le premier jour d'un nouveau mois
**When** le cron ou la logique de période s'exécute
**Then** un nouveau record QuotaUsage est créé avec tokensUsed = 0 et les nouvelles dates de période
**And** l'ancien record reste en base pour historique

### Story 6.3: Dashboard Admin Utilisation IA de l'Équipe

As a Admin connecté,
I want consulter l'utilisation IA de mon équipe,
So that je peux superviser la consommation et identifier les usages excessifs.

**Acceptance Criteria:**

**Given** un Admin accède à /settings/team/usage
**When** la page se charge
**Then** un tableau affiche pour chaque membre : nom, rôle, tokens utilisés ce mois, quota total, % consommé, barre de progression
**And** les membres sont triés par consommation décroissante par défaut (FR30)
**And** le total de l'équipe est affiché en en-tête ("Consommation équipe : X / Y tokens")

**Given** un Admin consulte le tableau d'utilisation
**When** il clique sur un header de colonne
**Then** le tableau est trié par cette colonne (ascendant/descendant)
**And** un filtre par période est disponible (mois courant, mois précédent, 3 derniers mois)

**Given** un Admin sélectionne une période passée
**When** le filtre est appliqué
**Then** les données QuotaUsage de la période sélectionnée sont affichées
**And** le tableau se met à jour sans rechargement de page (TanStack Query)

**Given** un membre a dépassé 90% de son quota
**When** le tableau est affiché
**Then** la ligne du membre est mise en surbrillance (fond Amber-50)
**And** un badge "Quota critique" apparaît à côté de son nom

**Given** un utilisateur avec le rôle PM ou Reviewer
**When** il tente d'accéder à /settings/team/usage
**Then** le guard RBAC retourne une erreur 403
**And** l'utilisateur est redirigé vers /settings

## Epic 7: Conformité RGPD & Gestion des Données

L'utilisateur exerce ses droits RGPD (accès, suppression, portabilité), la plateforme informe via politique de confidentialité, et les clés API sont stockées de manière sécurisée.

### Story 7.1: Accès & Export des Données Personnelles

As a utilisateur connecté,
I want accéder à mes données personnelles et les exporter,
So that je peux exercer mon droit d'accès et de portabilité conformément au RGPD.

**Acceptance Criteria:**

**Given** un utilisateur accède à /settings/privacy
**When** la page se charge
**Then** une section "Vos données personnelles" liste les catégories de données stockées : profil, projets, documentation, prompts, utilisation IA
**And** un bouton "Télécharger mes données" (primary) est visible (FR31)
**And** un bouton "Supprimer mon compte" (destructive, outline) est visible en bas de page

**Given** un utilisateur clique "Télécharger mes données"
**When** la requête POST /api/v1/users/me/export est envoyée
**Then** le backend compile un fichier ZIP contenant :

- `profil.json` : informations personnelles (nom, email, date inscription, rôle)
- `projets.json` : tous les projets créés par l'utilisateur (nom, description, statut, dates)
- `documentation.json` : toutes les sections DocumentSection de ses projets
- `prompts.json` : tous les prompts générés pour ses projets
- `utilisation.json` : historique QuotaUsage
  **And** les clés API ne sont JAMAIS incluses dans l'export (ni en clair, ni chiffrées)
  **And** le fichier est prêt au téléchargement (FR33)

**Given** l'export est prêt
**When** le fichier ZIP est généré
**Then** un lien de téléchargement temporaire (expiration 1h) est fourni
**And** un toast "Vos données sont prêtes au téléchargement" apparaît
**And** le téléchargement démarre automatiquement

**Given** un utilisateur a des projets partagés avec d'autres membres
**When** il exporte ses données
**Then** seuls les projets qu'il a créés sont inclus dans l'export
**And** les commentaires des reviewers sur ses projets sont inclus
**And** les données des autres membres ne sont JAMAIS incluses

**Given** le endpoint POST /api/v1/users/me/export est appelé
**When** le guard Auth vérifie l'identité
**Then** l'utilisateur ne peut exporter QUE ses propres données
**And** le tenant_id est vérifié via le Prisma client extension
**And** l'action est loggée dans les logs structurés (@repo/logger)

### Story 7.2: Suppression des Données Personnelles

As a utilisateur connecté,
I want demander la suppression de mon compte et de mes données,
So that je peux exercer mon droit à l'effacement conformément au RGPD.

**Acceptance Criteria:**

**Given** un utilisateur accède à /settings/privacy et clique "Supprimer mon compte"
**When** le dialog de confirmation s'ouvre
**Then** un message explique : "Cette action supprimera définitivement votre compte et toutes vos données personnelles sous 30 jours. Les projets partagés resteront accessibles aux autres membres."
**And** un champ de saisie demande le mot de passe actuel pour confirmer l'identité
**And** deux boutons : "Annuler" (secondary) et "Confirmer la suppression" (destructive)

**Given** un utilisateur confirme la suppression avec son mot de passe correct
**When** la requête DELETE /api/v1/users/me est envoyée
**Then** un email de confirmation est envoyé via Resend : "Votre demande de suppression a été enregistrée"
**And** l'email contient un lien pour annuler la demande dans les 7 jours
**And** le compte est marqué comme "PENDING_DELETION" (deletedAt = now)
**And** l'utilisateur est déconnecté immédiatement (FR32)

**Given** un compte est en status "PENDING_DELETION"
**When** 30 jours se sont écoulés sans annulation
**Then** les données personnelles sont anonymisées : nom → "Utilisateur supprimé", email → hash, passwordHash → null, image → null
**And** les clés API BYOK sont définitivement supprimées (pas de soft-delete)
**And** les projets dont l'utilisateur est le seul créateur sont soft-deleted
**And** les assignations de l'utilisateur sur les projets partagés sont supprimées (les projets restent pour les autres membres)

**Given** un utilisateur clique sur le lien d'annulation dans l'email
**When** il arrive sur /cancel-deletion/[token] dans les 7 jours
**Then** le status "PENDING_DELETION" est annulé (deletedAt = null)
**And** l'utilisateur peut se reconnecter normalement
**And** un toast "Suppression annulée" apparaît

**Given** un utilisateur connecté via Google OAuth demande la suppression
**When** le dialog de confirmation s'ouvre
**Then** au lieu du mot de passe, une case à cocher "Je confirme vouloir supprimer mon compte" est affichée
**And** le flow de suppression est identique après confirmation

**Given** le dernier Admin d'un tenant demande la suppression de son compte
**When** il confirme la suppression
**Then** un message d'erreur "Impossible : vous êtes le dernier Admin de votre équipe. Transférez le rôle Admin avant de supprimer votre compte." est affiché
**And** la suppression est bloquée

### Story 7.3: Politique de Confidentialité & Sécurité des Clés API

As a visiteur ou utilisateur,
I want consulter la politique de confidentialité et être assuré que mes clés API sont sécurisées,
So that je comprends comment mes données sont traitées et protégées.

**Acceptance Criteria:**

**Given** un visiteur ou utilisateur accède à /privacy
**When** la page se charge
**Then** la politique de confidentialité est affichée en page publique (accessible sans authentification)
**And** le contenu couvre : données collectées, finalités de traitement, durée de conservation, droits RGPD, contact DPO
**And** la date de dernière mise à jour est visible en haut de page (FR34)

**Given** un nouveau visiteur arrive sur la plateforme
**When** c'est sa première visite
**Then** un bandeau de consentement cookies s'affiche en bas de page
**And** les options "Accepter tout", "Refuser tout", "Personnaliser" sont proposées
**And** le choix est persisté en localStorage et respecté pour les analytics (Vercel Analytics)

**Given** un utilisateur a enregistré une clé BYOK (Story 1.5)
**When** un audit de sécurité vérifie le stockage
**Then** la clé est stockée chiffrée AES-256-GCM dans la table ApiKey
**And** la clé n'apparaît JAMAIS en clair dans : les logs serveur, les réponses API, l'interface utilisateur, les exports de données
**And** l'affichage côté client montre uniquement "sk-...xxxx" (4 derniers caractères masqués) (FR35)

**Given** une requête API retourne des données utilisateur
**When** la réponse contient un objet User ou ApiKey
**Then** les champs sensibles sont exclus du serializer : passwordHash, encryptedKey, refreshToken
**And** le ResponseInterceptor NestJS applique cette exclusion automatiquement
**And** les logs structurés (@repo/logger) redactent les champs sensibles (NFR5)

**Given** la PLATFORM_API_KEY est utilisée côté serveur
**When** un appel OpenRouter est effectué
**Then** la clé est lue depuis les variables d'environnement uniquement
**And** elle n'est JAMAIS transmise côté client, ni incluse dans les réponses API
**And** elle n'apparaît dans aucun log, même en mode debug (NFR9)
