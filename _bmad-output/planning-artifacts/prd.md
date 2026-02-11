---
stepsCompleted:
  [
    step-01-init,
    step-02-discovery,
    step-03-success,
    step-04-journeys,
    step-05-domain,
    step-06-innovation,
    step-07-project-type,
    step-08-scoping,
    step-09-functional,
    step-10-nonfunctional,
    step-11-polish,
  ]
classification:
  projectType: saas_b2b
  domain: developer_tools
  complexity: medium
  projectContext: brownfield
inputDocuments:
  - _bmad-output/planning-artifacts/product-brief-Projex-2026-02-08.md
  - docs/PROJECT_OVERVIEW.md
  - docs/TECHNOLOGY_STACK.md
  - docs/BMAD_METHODOLOGY.md
  - docs/architecture.md
  - docs/cli.md
  - docs/scripts.md
  - docs/contributing.md
documentCounts:
  briefs: 1
  research: 0
  brainstorming: 0
  projectDocs: 7
  projectContext: 0
workflowType: 'prd'
---

# Product Requirements Document - Projex

**Author:** Groot
**Date:** 2026-02-08

## Executive Summary

**Projex** est une plateforme SaaS B2B freemium qui permet aux Project Managers et développeurs de structurer leurs projets, générer de la documentation via l'IA, et produire des prompts IA contextualisés prêts à l'emploi.

**Problème :** Les PMs passent des heures à structurer manuellement la documentation projet sur Notion ou Jira. Les devs reçoivent des briefs incomplets et perdent du temps en allers-retours de clarification.

**Solution :** Projex transforme une description en langage naturel en documentation structurée complète (vision, exigences, specs, stack) en moins de 30 minutes au lieu de 3 heures, puis génère des prompts IA exploitables directement dans Claude Code ou d'autres outils.

**Différenciateur clé :** Là où Notion/Jira **organisent**, Projex **produit** — il combine gestion de projets et génération active de contenu exploitable via l'IA.

**Utilisateurs cibles :**

- **Primaires :** Project Managers (structuration + documentation), Développeurs (consommation docs + prompts)
- **Secondaires :** Reviewers (lecture seule), Admins (gestion d'équipe)

**Modèle :** Freemium (Free / Pro / Enterprise) avec acquisition via communautés dev.

## Success Criteria

### User Success

- **Gain de temps radical** : Un PM crée un projet documenté en < 30 minutes au lieu de 3 heures (réduction de 80%)
- **Documentation exploitable** : Un développeur peut démarrer sans réunion de clarification supplémentaire
- **Prompts actionnables** : Les prompts IA générés sont directement utilisables dans Claude Code
- **Adoption naturelle** : L'utilisateur revient sur Projex pour chaque nouveau projet

### Business Success

- **3 mois** : Base d'utilisateurs actifs en croissance régulière, validation du product-market fit
- **12 mois** : > 1 projet par utilisateur actif, premiers signaux de conversion freemium → payant, positionnement reconnu dans l'écosystème dev tools

### Technical Success

- **Temps de réponse IA** : Génération de documentation et prompts en < 30 secondes
- **Disponibilité** : Plateforme fiable pour un usage quotidien (cible 99%)
- **Scalabilité** : 30 utilisateurs simultanés au lancement, 200 à 12 mois

### Measurable Outcomes

| Critère                    | Mesure                                             | Cible                     |
| -------------------------- | -------------------------------------------------- | ------------------------- |
| Temps de structuration     | Durée création → projet documenté                  | < 30 minutes              |
| Satisfaction documentation | Feedback utilisateur post-génération               | > 80% positif             |
| Utilisation des prompts    | % de prompts générés effectivement copiés/utilisés | À mesurer après lancement |
| Rétention                  | Utilisateurs actifs revenant à J30                 | Croissance mensuelle      |
| Projets par utilisateur    | Moyenne projets actifs / compte                    | > 1                       |

## Project Scoping & Phased Development

### MVP Strategy & Philosophy

**Approche MVP :** MVP de résolution de problème — prouver que la documentation IA + les prompts contextualisés font gagner un temps radical aux PMs et devs.

**Principe directeur :** La qualité de la génération IA doit convaincre dès la V1. Pas de version dégradée — l'expérience IA est la promesse, elle doit être tenue au lancement.

**Architecture MVP simplifiée :**

- Isolation logique (même base, filtrage par tenant) — migration vers bases séparées en V2
- 3 rôles (Admin, PM, Reviewer) — Dev et Super-Admin ajoutés en V2
- Quota IA global simple — quotas par tier en V2
- Confirmation simple de suppression — validation par pair en V2

### MVP Feature Set (Phase 1)

**Core User Journeys Supported :**

- Karim (PM) : Crée un projet, décrit son idée, l'IA génère la documentation, il génère les prompts et invite un reviewer
- Reviewer : Accède en lecture seule via invitation, consulte la documentation
- Admin : Gère l'équipe, invite les membres, vue d'ensemble des projets

**Must-Have Capabilities :**

- Création et organisation de projets avec tableau de bord
- Génération de documentation IA structurée (vision, exigences, specs, stack)
- Génération de prompts IA contextualisés prêts à l'emploi
- Authentification et inscription freemium
- Gestion des rôles (Admin, PM, Reviewer)
- Invitation et accès lecture seule pour reviewers
- Intégration OpenRouter pour la couche IA
- Modèle BYOK + clé par défaut plateforme
- Isolation logique des données par tenant
- Conformité RGPD de base

**Explicitement hors MVP :**

- Rôles Dev et Super-Admin
- Intégrations Slack et Webhooks
- Bases de données séparées par tenant
- Validation collaborative de suppression (par pair)
- Quotas IA différenciés par tier
- Agents IA de développement
- Connexion GitHub

### Phase 2 — Growth

- Rôle Dev avec accès prompts et documentation
- Rôle Super-Admin avec panneau d'administration plateforme
- Architecture multi-tenant à bases séparées
- Validation collaborative de suppression par pair
- Quotas IA différenciés par tier (Free/Pro/Enterprise)
- Intégration Slack (notifications projet)
- Webhooks sortants
- Agents IA de développement (méthode BMAD)
- Connexion GitHub (liaison projet-dépôt)

### Phase 3 — Expansion

- Collaboration multi-agents avancée
- Système de plugins pour frameworks et stacks
- Marketplace de templates et workflows
- Environnements d'exécution cloud
- Plateforme écosystème complète

### Risk Mitigation Strategy

**Risques techniques :**

| Risque                               | Mitigation                                                                                                                    |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Qualité IA insuffisante au lancement | Investissement fort sur l'ingénierie des prompts et les templates structurés — la V1 doit convaincre, pas de fallback dégradé |
| Complexité OpenRouter                | Commencer avec 1-2 modèles supportés, élargir progressivement                                                                 |
| Isolation logique insuffisante       | Conception du schéma avec migration vers bases séparées prévue dès le départ                                                  |

**Risques marché :**

| Risque                  | Mitigation                                                                                      |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| Adoption lente          | Acquisition via communautés dev — contenu, démos, retours d'expérience                          |
| Concurrence Notion/Jira | Positionnement sur la génération IA (ce qu'ils ne font pas), pas sur la gestion de projets pure |

**Risques ressources :**

| Risque             | Mitigation                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------------- |
| MVP déjà ambitieux | Aucune fonctionnalité supplémentaire — le périmètre défini est le strict minimum, pas de scope creep |

## User Journeys

### Journey 1 — Karim, le PM qui structure en 30 minutes

**Opening Scene :** Karim vient de décrocher un nouveau client. Il a une idée claire du projet mais sait qu'il va passer des heures à structurer la documentation sur Notion. Il ouvre Projex.

**Rising Action :** Il crée un nouveau projet et décrit son idée en langage naturel — le problème, les utilisateurs cibles, la vision. L'IA de Projex génère automatiquement la documentation structurée : vision produit, exigences fonctionnelles, spécifications techniques, suggestions de stack. Karim affine quelques points, ajuste les priorités.

**Climax :** En 30 minutes, Karim a un projet entièrement documenté — ce qui lui prenait 3 heures sur Notion. Il génère les prompts IA contextualisés et les envoie à son développeur. Il invite son client en lecture seule pour valider les orientations.

**Resolution :** Karim gère désormais ses 4 projets actifs depuis le tableau de bord Projex. Chaque projet est structuré, documenté, et ses devs ont tout ce qu'il faut pour travailler. Il ne retourne plus sur Notion.

### Journey 2 — Amina, la dev qui démarre sans flou

**Opening Scene :** Amina reçoit un email d'invitation de Karim. Un nouveau projet l'attend sur Projex. Habituellement, elle redoute les briefs incomplets et les allers-retours de clarification.

**Rising Action :** Elle clique sur le lien d'invitation et accède au projet. Elle découvre une documentation complète et structurée — vision, exigences, specs techniques, stack recommandée. Tout est clair, organisé, exploitable.

**Climax :** Amina accède aux prompts IA générés spécifiquement pour ce projet. Elle les copie dans Claude Code et démarre le développement avec une base solide. Pas de réunion de clarification nécessaire — la doc répond à toutes ses questions.

**Resolution :** Amina utilise Projex comme référence tout au long du développement. Quand une question se pose, elle consulte la documentation du projet au lieu de déranger le PM.

### Journey 3 — Le Reviewer qui valide à distance

**Opening Scene :** Le client de Karim reçoit un lien d'invitation en lecture seule. Il ne connaît pas Projex mais veut suivre l'avancement de son projet.

**Rising Action :** Il accède au projet sans créer de compte complet. Il voit la documentation structurée — vision, exigences, specs. Il peut lire et comprendre les orientations prises.

**Climax :** Le client valide les orientations directement — les choix techniques sont clairs, les priorités visibles. Pas besoin d'une réunion de présentation.

**Resolution :** Le client suit l'évolution du projet à son rythme avec confiance dans la structuration et la transparence du processus.

### Journey 4 — L'Admin qui gère son espace

**Opening Scene :** Un lead tech d'une petite agence crée un compte Projex pour son équipe de 5 personnes. Il veut centraliser la gestion de tous leurs projets clients.

**Rising Action :** Il configure les accès — invite les PMs et les devs, définit les rôles. Pour chaque projet client, il configure les accès lecture pour les stakeholders externes.

**Climax :** Il a une vue d'ensemble de tous les projets en cours via le tableau de bord — phase d'idée, prêt pour le développement, en cours.

**Resolution :** L'agence fonctionne avec Projex comme outil central. L'admin gère les accès, suit la maturité des projets, et l'équipe est autonome.

### Journey 5 — Le Super-Admin plateforme _(V2)_

**Opening Scene :** L'opérateur de la plateforme Projex doit gérer l'ensemble des comptes, surveiller l'utilisation et assurer le bon fonctionnement du service.

**Rising Action :** Via un panneau d'administration dédié, il accède aux métriques globales — utilisateurs, projets, utilisation IA, taux de conversion. Il gère les comptes et surveille les abus.

**Climax :** Il identifie les tendances d'utilisation et les points de friction pour guider l'évolution de la plateforme.

**Resolution :** Le super-admin maintient une plateforme saine et en croissance grâce à une visibilité complète sur l'écosystème.

### Journey Requirements Summary

| Parcours    | Capacités révélées                                                                                                        | Phase         |
| ----------- | ------------------------------------------------------------------------------------------------------------------------- | ------------- |
| Karim (PM)  | Création projet, input langage naturel, génération doc IA, génération prompts, invitation collaborateurs, tableau de bord | MVP           |
| Amina (Dev) | Accès par invitation/lien, lecture documentation, accès prompts IA, référence projet                                      | V2 (rôle Dev) |
| Reviewer    | Accès lecture seule par lien, consultation documentation                                                                  | MVP           |
| Admin       | Gestion d'équipe, configuration rôles/accès, vue d'ensemble multi-projets, suivi maturité                                 | MVP           |
| Super-Admin | Panneau administration, métriques globales, gestion comptes, surveillance utilisation                                     | V2            |

## Domain-Specific Requirements

### Conformité & Vie Privée

- **RGPD** : Consentement, droit d'accès, droit à l'effacement, portabilité des données
- **Pas de chiffrement au repos** : Compatibilité avec les workflows GitHub (push de code)
- **Politique de confidentialité** : Information claire sur le traitement des données projet

### Sécurité & Gestion des Clés IA

- **Modèle BYOK (Bring Your Own Key)** : Chaque utilisateur peut configurer sa propre clé API dans ses paramètres
- **Clé par défaut Projex** : Clé API plateforme disponible par défaut, jamais visible ni lisible par le client
- **Limites d'utilisation IA** : Quota global au MVP, quotas configurables par tier en V2
- **Stockage sécurisé des clés** : Clés API chiffrées, non exposées dans les interfaces ou logs

### Isolation des Données

- **Isolation par assignation** : Chaque membre ne voit que les projets assignés + créés
- **Isolation entre comptes** : Aucune visibilité inter-comptes
- **Accès Admin** : Vue d'ensemble des projets de son équipe uniquement
- **Accès Super-Admin** _(V2)_ : Visibilité globale pour gestion et monitoring

### Risques & Mitigations

| Risque                             | Mitigation                                                                |
| ---------------------------------- | ------------------------------------------------------------------------- |
| Fuite de clé API utilisateur       | Stockage chiffré, jamais affichée en clair après saisie                   |
| Abus de la clé par défaut Projex   | Limites d'utilisation strictes, monitoring                                |
| Accès non autorisé aux projets     | Isolation par assignation + vérification des permissions à chaque requête |
| Données sensibles dans les projets | Conformité RGPD, politique de confidentialité, droit à l'effacement       |

## Innovation & Novel Patterns

### Detected Innovation Areas

- **IA générative appliquée à la gestion de projets** : Input en langage naturel → documentation projet structurée automatique. Aucun outil existant ne fait ce pont entre description brute et documentation exploitable
- **Génération de prompts contextualisés** : Prompts IA prêts à l'emploi basés sur la documentation du projet, exploitables dans Claude Code ou d'autres outils
- **Convergence gestion + génération** : Là où Notion/Jira organisent, Projex **produit** — structuration de projets + création active de contenu
- **Modèle BYOK flexible** : Clé plateforme par défaut ou clé personnelle, optimisant accessibilité et contrôle des coûts

### Validation Approach

- Qualité documentation IA : taux de satisfaction utilisateur > 80%
- Utilisation des prompts : % de prompts copiés/utilisés
- Temps de structuration : 30 min vs 3h avec utilisateurs réels en beta

### Risk Mitigation

| Risque Innovation         | Fallback                                                                                       |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| Qualité IA insuffisante   | Templates manuels, édition manuelle de la doc générée                                          |
| Prompts non exploitables  | Édition des prompts, feedback loop pour améliorer la génération                                |
| Adoption lente du concept | Valeur immédiate même sans IA — gestion de projets + documentation structurée fonctionne seule |

## SaaS B2B Specific Requirements

### Project-Type Overview

Projex est une plateforme SaaS B2B multi-tenant freemium à 3 tiers, avec intégrations IA flexibles via OpenRouter. L'architecture évolue progressivement : isolation logique au MVP, bases séparées par équipe en V2.

### Tenant Model

- **MVP** : Isolation logique (même base, filtrage par tenant_id) — architecture simple et rapide à déployer
- **V2** : Migration vers bases séparées par équipe — isolation totale, backup/restore par client, conformité RGPD simplifiée
- **Considérations** : Concevoir le schéma dès le MVP pour faciliter la migration vers bases séparées

### RBAC Matrix (Role-Based Access Control)

_MVP : Admin, PM, Reviewer. V2 : ajout Dev et Super-Admin._

| Permission                          | Super-Admin | Admin | PM  |   Dev    | Reviewer |
| ----------------------------------- | :---------: | :---: | :-: | :------: | :------: |
| Gérer la plateforme globale         |  ✓ _(V2)_   |       |     |          |          |
| Gérer les comptes/utilisateurs      |  ✓ _(V2)_   |       |     |          |          |
| Configurer quotas IA                |  ✓ _(V2)_   |   ✓   |     |          |          |
| Gérer l'équipe (invitations, rôles) |             |   ✓   |     |          |          |
| Vue d'ensemble tous projets équipe  |             |   ✓   |     |          |          |
| Créer un projet                     |             |   ✓   |  ✓  |          |          |
| Supprimer un projet                 |             |   ✓   |  ✓  |          |          |
| Générer documentation IA            |             |       |  ✓  | ✓ _(V2)_ |          |
| Générer prompts IA                  |             |       |  ✓  | ✓ _(V2)_ |          |
| Inviter des reviewers               |             |   ✓   |  ✓  |          |          |
| Lire documentation projet           |             |   ✓   |  ✓  | ✓ _(V2)_ |    ✓     |
| Accéder aux prompts                 |             |       |  ✓  | ✓ _(V2)_ |          |

_Suppression : confirmation simple au MVP, validation par un pair de même rôle en V2._

### Subscription Tiers

| Feature                    | Free       | Pro    | Enterprise       |
| -------------------------- | ---------- | ------ | ---------------- |
| Nombre de projets          | 2          | 6      | 20+ (négociable) |
| Membres d'équipe           | Limité     | Étendu | Illimité         |
| Quotas IA (génération doc) | Limité     | Étendu | Étendu+          |
| Quotas IA (prompts)        | Limité     | Étendu | Étendu+          |
| Accès reviewers externes   | ✓          | ✓      | ✓                |
| Support                    | Communauté | Email  | Prioritaire      |

_MVP : quota IA global simple. V2 : quotas différenciés par tier._

### Integrations

| Intégration    | Description                                                           | Phase |
| -------------- | --------------------------------------------------------------------- | ----- |
| **OpenRouter** | Passerelle API IA multi-fournisseurs (Claude, GPT, Mistral, etc.)     | MVP   |
| **Slack**      | Notifications d'activité projet (création, mises à jour, invitations) | V2    |
| **Webhooks**   | Points d'intégration sortants pour outils tiers (CI/CD, ticketing)    | V2    |
| **Ticketing**  | Liste de tickets intégrée à la documentation projet                   | MVP   |

## Functional Requirements

### Gestion de Projets

- **FR1** : Le PM peut créer un nouveau projet en décrivant son idée en langage naturel
- **FR2** : Le PM peut organiser et gérer ses projets depuis un tableau de bord
- **FR3** : Le PM peut suivre le niveau de maturité de chaque projet
- **FR4** : Le PM peut modifier les informations d'un projet existant
- **FR5** : Le PM peut supprimer un projet avec confirmation
- **FR6** : L'Admin peut voir l'ensemble des projets de son équipe depuis un tableau de bord
- **FR7** : Chaque utilisateur ne voit que les projets auxquels il est assigné ou qu'il a créés

### Génération de Documentation IA

- **FR8** : Le PM peut générer une documentation projet structurée à partir de sa description en langage naturel
- **FR9** : La documentation générée couvre les sections : vision produit, exigences fonctionnelles, spécifications techniques, stack recommandée
- **FR10** : Le PM peut éditer et affiner la documentation générée par l'IA
- **FR11** : Le PM peut regénérer tout ou partie de la documentation
- **FR12** : La documentation générée est consultable par tous les membres assignés au projet

### Génération de Prompts IA

- **FR13** : Le PM peut générer des prompts IA contextualisés basés sur la documentation du projet
- **FR14** : Les prompts générés sont directement exploitables dans des outils comme Claude Code
- **FR15** : Le PM peut copier les prompts générés pour les utiliser en dehors de Projex
- **FR16** : Le PM peut éditer les prompts générés avant de les partager

### Utilisateurs & Authentification

- **FR17** : Un visiteur peut s'inscrire avec un compte gratuit (freemium)
- **FR18** : Un utilisateur peut se connecter et se déconnecter de la plateforme
- **FR19** : Un utilisateur peut gérer son profil et ses paramètres de compte
- **FR20** : Un utilisateur peut configurer sa propre clé API IA dans ses paramètres (BYOK)
- **FR21** : La plateforme fournit une clé API par défaut non visible par l'utilisateur

### Équipe & Contrôle d'Accès

- **FR22** : L'Admin peut inviter des membres dans son équipe
- **FR23** : L'Admin peut attribuer un rôle (Admin, PM, Reviewer) à chaque membre
- **FR24** : Le PM peut inviter un reviewer externe en lecture seule sur un projet
- **FR25** : Le Reviewer peut accéder en lecture seule à la documentation des projets auxquels il est invité
- **FR26** : Les données d'une équipe sont isolées et inaccessibles aux autres équipes

### Configuration IA & Quotas

- **FR27** : La plateforme s'intègre à OpenRouter pour supporter plusieurs fournisseurs d'IA
- **FR28** : L'utilisateur peut choisir le modèle IA à utiliser via sa configuration OpenRouter
- **FR29** : La plateforme applique un quota global d'utilisation IA par utilisateur
- **FR30** : L'Admin peut consulter l'utilisation IA de son équipe

### Conformité & Données

- **FR31** : L'utilisateur peut demander l'accès à ses données personnelles (RGPD)
- **FR32** : L'utilisateur peut demander la suppression de ses données personnelles (RGPD)
- **FR33** : L'utilisateur peut exporter ses données projet (portabilité)
- **FR34** : La plateforme informe l'utilisateur du traitement de ses données via une politique de confidentialité
- **FR35** : Les clés API utilisateurs sont stockées de manière sécurisée et ne sont jamais réaffichées après saisie

## Non-Functional Requirements

### Performance

- **NFR1** : La génération de documentation IA complète s'effectue en moins de 30 secondes
- **NFR2** : La génération de prompts IA s'effectue en moins de 30 secondes
- **NFR3** : Les actions utilisateur classiques (navigation, chargement de pages, CRUD) répondent en moins de 2 secondes
- **NFR4** : Le tableau de bord se charge en moins de 3 secondes, quel que soit le nombre de projets affichés

### Sécurité

- **NFR5** : Les clés API utilisateurs sont chiffrées avant stockage et ne sont jamais exposées en clair dans l'interface, les logs ou les réponses API
- **NFR6** : Toutes les communications client-serveur sont chiffrées via HTTPS/TLS
- **NFR7** : Les sessions utilisateur expirent après une période d'inactivité configurable
- **NFR8** : Les requêtes API vérifient les permissions utilisateur à chaque appel (isolation par assignation)
- **NFR9** : La clé API par défaut de la plateforme n'est jamais transmise ni visible côté client

### Scalabilité

- **NFR10** : La plateforme supporte 30 utilisateurs simultanés au lancement
- **NFR11** : La plateforme supporte 200 utilisateurs simultanés à 12 mois sans dégradation de performance supérieure à 10%
- **NFR12** : L'architecture permet la migration vers des bases séparées par tenant sans interruption de service majeure

### Accessibilité

- **NFR13** : L'interface respecte les standards WCAG 2.1 niveau AA dès le MVP
- **NFR14** : Toutes les fonctionnalités sont accessibles au clavier
- **NFR15** : Les contenus générés par l'IA sont structurés avec une hiérarchie sémantique correcte

### Intégration

- **NFR16** : L'intégration OpenRouter supporte les erreurs et timeouts du fournisseur avec des messages d'erreur explicites pour l'utilisateur
- **NFR17** : Le changement de modèle IA via OpenRouter ne nécessite aucun redéploiement

### Fiabilité

- **NFR18** : La plateforme vise une disponibilité de 99% hors maintenance planifiée
- **NFR19** : En cas d'erreur de génération IA, l'utilisateur peut relancer la génération sans perte de ses données d'entrée
