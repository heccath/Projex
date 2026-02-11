---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
lastStep: 14
inputDocuments:
  - _bmad-output/planning-artifacts/prd.md
  - _bmad-output/planning-artifacts/product-brief-Projex-2026-02-08.md
  - _bmad-output/planning-artifacts/prd-validation-report.md
  - docs/TECHNOLOGY_STACK.md
  - docs/architecture.md
---

# UX Design Specification Projex

**Author:** Groot
**Date:** 2026-02-08

---

## Executive Summary

### Project Vision

Projex est une plateforme SaaS B2B freemium qui transforme une description en langage naturel en documentation projet structurée complète en < 30 minutes (au lieu de 3h), puis génère des prompts IA contextualisés exploitables dans Claude Code ou d'autres outils. Le différenciateur clé : là où Notion/Jira organisent, Projex produit.

### Target Users

**Karim (PM Freelance, 32 ans)** — Utilisateur principal. Gère 3-5 projets simultanément. Crée des projets, décrit en langage naturel, génère la documentation et les prompts, invite des reviewers. Niveau tech intermédiaire. Actuellement sur Notion/Jira (payants). Frustration : heures perdues à structurer manuellement, specs incomplètes.

**Reviewer (Client/Stakeholder)** — Accès lecture seule par invitation. Consulte la documentation pour valider les orientations. Peut être non-technique. Ne crée pas de compte complet — accès simplifié via lien d'invitation.

**Admin (Lead Tech agence)** — Gère l'équipe (invitations, rôles). Vue d'ensemble de tous les projets de son espace. Configure les accès lecture pour les stakeholders externes.

**Amina (Dev Full-Stack, 27 ans)** — Au MVP : consommatrice de documentation via accès reviewer. En V2 : rôle Dev dédié avec accès aux prompts IA et documentation complète.

### Key Design Challenges

1. **L'expérience de génération IA** — Coeur de la promesse produit. L'utilisateur décrit en langage naturel, l'IA génère une documentation complète. Défis : rendre l'interaction naturelle, gérer l'attente (< 30s) avec feedback visuel, permettre l'édition/raffinement sans friction. L'expérience doit convaincre dès la première utilisation — pas de seconde chance.

2. **La navigation multi-rôles** — 3 rôles MVP (Admin, PM, Reviewer) avec permissions très différentes. L'interface doit s'adapter au rôle sans complexité visible : l'Admin voit l'espace complet, le PM ses projets + création, le Reviewer uniquement les docs partagées en lecture seule.

3. **L'onboarding freemium** — Convertir un visiteur en utilisateur actif rapidement. Le "moment aha" (voir la doc générée par l'IA) doit arriver en < 5 minutes après l'inscription. Le flow inscription → premier projet → première génération IA doit être fluide et guidé.

4. **L'accessibilité native** — WCAG 2.1 AA dès le MVP. Navigation clavier complète, hiérarchie sémantique, contrastes suffisants. Contrainte structurante pour toutes les décisions de design.

### Design Opportunities

1. **Différenciation par l'expérience IA** — Là où les concurrents proposent des tableaux et des listes statiques, Projex peut offrir une expérience assistée unique où l'IA est le moteur central de l'UX, pas un gadget en marge.

2. **Le "copy-to-clipboard" comme conversion** — Les prompts IA copiables sont le pont direct vers l'action concrète. Un bouton "Copier" bien placé = valeur immédiate ressentie. Chaque copie est un signal d'engagement mesurable.

3. **Le dashboard comme hub d'activité** — Plutôt qu'une liste de projets passive, un tableau de bord qui montre la progression (idée → documenté → prompts générés) et guide le PM vers la prochaine action à forte valeur.

4. **L'invitation comme vecteur de croissance** — Le flow d'invitation reviewer est aussi un canal d'acquisition. Le reviewer découvre Projex via un projet bien structuré — première impression produit sans friction.

## Core User Experience

### Defining Experience

**Boucle core : Décrire → Générer → Exploiter**

L'action centrale de Projex est le cycle de transformation : le PM décrit son projet, l'IA génère la documentation structurée, puis le PM génère et copie les prompts IA. Tout le design converge vers cette boucle — chaque écran, chaque interaction doit la faciliter ou l'accélérer.

**Double mode d'input :**

- **Mode libre** — Champ texte unique pour coller un brief existant ou décrire spontanément. Pour les PMs qui savent déjà ce qu'ils veulent.
- **Mode guidé** — L'IA pose des questions séquentielles (problème, utilisateurs, vision, stack). Pour les PMs qui partent de zéro ou veulent une structuration assistée.
- **Transition fluide** — Le PM peut commencer en mode libre et basculer en mode guidé (et vice versa) à tout moment sans perte de contexte.

**Édition section par section :**

- La documentation générée est découpée en sections éditables indépendamment (vision, exigences, specs, stack)
- Chaque section peut être regénérée individuellement sans affecter les autres
- Les modifications manuelles du PM sont préservées lors de la regénération d'une autre section
- Historique des versions par section pour revenir en arrière si nécessaire

### Platform Strategy

**Web-first, responsive mobile :**

- Application web responsive comme plateforme principale
- Desktop/laptop : expérience complète — création, génération, édition, gestion d'équipe
- Mobile : expérience de consultation et suivi — tableau de bord, lecture documentation, copie de prompts, invitations
- Pas d'application native au MVP — le responsive couvre les usages mobiles des PMs (vérification rapide, partage en déplacement)

**Interactions :**

- Desktop : souris + clavier (raccourcis clavier pour les actions fréquentes)
- Mobile : touch-first avec adaptation des zones de tap et de la navigation
- Pas de fonctionnalité offline au MVP — connexion requise pour la génération IA

**Contrainte WCAG 2.1 AA :**

- Navigation clavier complète sur toutes les plateformes
- Hiérarchie sémantique HTML native
- Contrastes suffisants, tailles de texte adaptatives
- Composants NextUI/Shadcn comme base accessible

### Effortless Interactions

1. **Premier projet en < 5 minutes** — De l'inscription à la première documentation générée. La clé API par défaut élimine toute configuration. L'onboarding guide vers la création immédiate.

2. **Switch libre ↔ guidé sans friction** — Le PM passe d'un mode à l'autre en un clic. Le contexte déjà saisi est conservé. L'IA s'adapte au mode choisi.

3. **Copie de prompts en un clic** — Bouton "Copier" visible et accessible sur chaque prompt. Feedback visuel immédiat (toast "Copié !"). Formatage préservé pour l'outil cible.

4. **Invitation reviewer sans friction** — Générer un lien d'invitation en 2 clics. Le reviewer accède sans inscription complète. Expérience de lecture immédiate.

5. **Regénération chirurgicale** — Regénérer une section sans toucher aux autres. Les modifications manuelles du PM sont sanctuarisées. Bouton "Regénérer" visible sur chaque section.

### Critical Success Moments

1. **Le "moment aha" (make-or-break)** — La première documentation générée par l'IA doit impressionner par sa qualité et sa structure. C'est le moment de conversion : si le PM pense "c'est mieux que ce que j'aurais fait manuellement", il est acquis. Feedback visuel pendant la génération (streaming progressif, pas un écran blanc pendant 30s).

2. **La regénération réussie** — Le PM modifie l'input d'une section, regénère, et obtient un résultat amélioré sans perdre ses autres modifications. Confiance dans le système = usage récurrent.

3. **Le premier prompt copié** — Le PM copie un prompt, le colle dans Claude Code, et obtient un résultat exploitable. C'est la preuve de la valeur end-to-end de Projex.

4. **Le reviewer qui valide** — Le client/stakeholder accède en lecture seule et comprend immédiatement les orientations. Pas de confusion, pas de questions — la doc parle d'elle-même.

5. **Le retour sur le dashboard** — Le PM revient sur Projex et retrouve instantanément où il en était. Le tableau de bord lui montre la prochaine action à valeur. Sensation de contrôle et de progression.

### Experience Principles

1. **L'IA produit, l'humain affine** — L'IA génère le premier jet complet ; le PM édite, ajuste et valide. Jamais l'inverse. L'effort initial est toujours côté machine.

2. **Valeur en 5 minutes** — Chaque nouveau utilisateur doit ressentir la valeur du produit dans les 5 premières minutes. Zéro configuration, zéro friction avant le "moment aha".

3. **Section par section, jamais tout-ou-rien** — Toute interaction avec le contenu généré est granulaire. Éditer une section, regénérer une section, copier un prompt. Pas de blocs monolithiques.

4. **Mobile = consulter, Desktop = produire** — Le responsive adapte l'expérience au contexte d'usage. Pas de feature cachée sur mobile, mais une priorisation différente des actions.

5. **L'accessibilité n'est pas un ajout** — WCAG 2.1 AA guide les choix de composants, de couleurs, de navigation et de structure dès la conception. Pas de retrofit.

## Desired Emotional Response

### Primary Emotional Goals

1. **Créativité assistée** — L'utilisateur doit se sentir comme un créateur augmenté par l'IA, pas comme un opérateur de machine. Le sentiment visé : "L'IA m'aide à explorer et structurer mes idées, je reste aux commandes." Comparable à l'expérience Notion AI — exploratoire, inspirante, flexible.

2. **Confiance décontractée** — Face à un résultat imparfait ou une erreur, l'utilisateur doit ressentir "pas grave, je relance" plutôt que de la frustration. Le coût perçu d'un échec doit être quasi nul. L'IA est un brouillon intelligent, pas un oracle infaillible.

3. **Crédibilité professionnelle** — Le reviewer qui découvre la documentation générée doit penser : "C'est impressionnant, ce projet est bien structuré." La qualité visuelle et structurelle de l'output est un vecteur de crédibilité pour le PM qui partage son travail.

### Emotional Journey Mapping

| Phase                           | Émotion visée                                                                        | Anti-émotion                         |
| ------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------ |
| **Découverte / Inscription**    | Curiosité + facilité ("c'est simple, j'essaie")                                      | Pas de friction bureaucratique       |
| **Premier input (description)** | Liberté créative ("je m'exprime comme je veux")                                      | Pas d'anxiété de la page blanche     |
| **Génération IA**               | Anticipation excitée → surprise positive ("wow, c'est mieux que ce que j'attendais") | Pas d'attente anxieuse               |
| **Lecture du résultat**         | Fierté assistée ("c'est mon projet, mais mieux structuré")                           | Pas de sentiment de dépossession     |
| **Édition / regénération**      | Contrôle ludique ("j'affine, je joue avec")                                          | Pas de peur de casser                |
| **Copie de prompts**            | Satisfaction d'efficacité ("prêt à agir")                                            | Pas de doute sur l'utilité           |
| **Erreur / résultat décevant**  | Résilience décontractée ("pas grave, je relance")                                    | Pas de frustration ni de culpabilité |
| **Reviewer consulte**           | Impression de professionnalisme ("ce PM est organisé")                               | Pas de confusion ni de surcharge     |
| **Retour sur le dashboard**     | Progression claire ("je sais où j'en suis")                                          | Pas de désorientation                |

### Micro-Emotions

- **Confiance > Confusion** — L'interface doit inspirer confiance à chaque étape. Le PM sait toujours où il en est et quoi faire ensuite. Priorité haute.
- **Excitation > Anxiété** — La génération IA doit créer de l'anticipation positive (streaming progressif, animations subtiles), jamais de l'angoisse de l'attente.
- **Accomplissement > Frustration** — Chaque section complétée = micro-victoire visible. La progression est tangible et célébrée discrètement.
- **Décontraction > Perfectionnisme** — Le système encourage l'itération rapide ("relance, ajuste") plutôt que la perfection du premier coup. Le coût d'essai est nul.
- **Crédibilité > Doute** — L'output doit avoir une qualité visuelle et structurelle qui élimine le doute du reviewer. Le PM partage avec assurance.

### Design Implications

- **Créativité assistée → UX exploratoire** — Mode guidé conversationnel qui pose des questions stimulantes. Suggestions de l'IA non-imposées. Possibilité de bifurquer, revenir, explorer sans conséquence.
- **Résilience décontractée → Coût d'erreur nul** — Regénération en un clic, undo omniprésent, pas de confirmation anxiogène ("Êtes-vous sûr ?"). Messages d'erreur légers et orientés action ("Hmm, essayons autrement").
- **Crédibilité professionnelle → Output soigné** — Typographie propre, mise en page structurée, hiérarchie visuelle claire dans la documentation générée. Le rendu doit être "partageable tel quel".
- **Anticipation positive → Feedback de génération** — Streaming progressif du contenu généré (pas d'écran de chargement vide). Animations subtiles qui montrent l'IA "en train de réfléchir".
- **Micro-victoires → Indicateurs de progression** — Barre ou indicateur de complétion par projet. Feedback visuel discret à chaque section terminée (checkmark, couleur).

### Emotional Design Principles

1. **L'erreur est un brouillon, pas un échec** — Le système normalise l'itération. Regénérer n'est pas "corriger une erreur", c'est "explorer une autre possibilité". Le vocabulaire, les icônes et le feedback reflètent cette philosophie.

2. **L'IA propose, le PM dispose** — L'utilisateur ne doit jamais se sentir dépossédé de son projet. L'IA est un assistant créatif, pas un auteur. Le PM garde le sentiment de propriété intellectuelle sur sa documentation.

3. **La qualité visible construit la confiance** — Chaque pixel de l'output généré contribue à la crédibilité du PM face à ses stakeholders. La documentation ne doit pas "avoir l'air générée par une IA" mais "avoir l'air d'un travail professionnel bien structuré".

4. **Le coût d'essai doit tendre vers zéro** — Aucune action ne doit paraître irréversible ou coûteuse. L'utilisateur doit pouvoir expérimenter librement avec l'IA sans crainte de conséquences négatives.

5. **La progression motive, la surcharge démotive** — Montrer clairement où l'utilisateur en est (sections complètes, prompts générés) sans surcharger de métriques ou de notifications. Dashboard informatif, pas anxiogène.

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

#### Notion — L'outil à tout faire, élégamment

- **Force UX principale :** Flexibilité structurée. L'utilisateur construit ce qu'il veut avec des blocs modulaires sans jamais se sentir perdu. Le système de blocs rend chaque page à la fois libre et organisée.
- **Onboarding :** Templates pré-remplis qui montrent la valeur immédiatement. L'utilisateur ne part pas d'une page blanche — il adapte.
- **Design visuel :** Typographie soignée (serif pour les titres, sans-serif pour le corps), espacement généreux, palette neutre avec accents subtils. L'interface respire.
- **IA intégrée :** Notion AI est contextuelle — elle travaille sur le contenu existant, pas dans un silo séparé. L'IA est un outil dans le flux, pas une feature à part.
- **Ce qui crée le retour :** La sensation d'espace personnel organisé. "Tout est là, bien rangé, à ma façon."

#### Linear — La vitesse comme philosophie

- **Force UX principale :** Rapidité perçue et réelle. Chaque interaction est instantanée. Les animations sont rapides et purposeful — elles guident l'œil, pas le distraire.
- **Navigation :** Commande palette (Cmd+K) comme hub central. Navigation clavier-first. Peu de clics pour atteindre n'importe quelle action.
- **Design visuel :** Dark mode premium, gradients subtils, icônes custom, micro-animations fluides. L'esthétique communique "outil professionnel haut de gamme".
- **Onboarding :** Opinionated — Linear ne demande pas comment organiser, il propose un workflow optimal. Moins de choix = moins de friction.
- **Ce qui crée le retour :** Le plaisir d'utilisation. "C'est beau, c'est rapide, ça marche."

#### Figma — La collaboration invisible

- **Force UX principale :** Collaboration en temps réel qui paraît magique. Voir les curseurs des autres, les changements en direct — sans effort.
- **Navigation :** Hiérarchie visuelle claire (fichiers → pages → frames). Zoom sémantique — le niveau de détail s'adapte au niveau de zoom.
- **Design visuel :** Interface minimaliste qui s'efface devant le contenu. L'outil ne se met pas en travers du travail.
- **Ce qui crée le retour :** La source de vérité unique. "Tout le monde voit la même chose, toujours à jour."

#### Jira — Le contre-exemple sélectif

- **Force UX :** Exhaustivité fonctionnelle. Jira couvre tous les cas d'usage de gestion de projet.
- **Faiblesse UX :** Complexité visible. Trop d'options, trop de menus, trop de configuration avant d'être productif. Le temps avant la première valeur est trop long.
- **Leçon pour Projex :** Les utilisateurs de Jira sont habitués à la puissance mais frustrés par la lourdeur. Projex doit offrir le sentiment de contrôle de Jira sans sa complexité.

### Transferable UX Patterns

**Patterns de navigation :**

- **Command Palette (Linear)** — Accès rapide à toute action via Cmd+K. Idéal pour les PMs habitués aux raccourcis. Applicable au switch entre projets, sections, et actions de génération.
- **Hiérarchie progressive (Notion)** — L'information se révèle progressivement. Le dashboard montre les projets, un clic montre les sections, un clic montre le contenu. Pas de surcharge initiale.

**Patterns d'interaction :**

- **Blocs éditables inline (Notion)** — Chaque section de documentation est un bloc éditable directement en place. Pas de mode édition séparé. Cohérent avec notre choix "section par section".
- **Feedback instantané (Linear)** — Chaque action a une réponse visuelle en < 100ms. Les animations confirment l'action sans ralentir. Applicable aux actions copier, regénérer, sauvegarder.
- **Streaming progressif (Notion AI)** — Le contenu généré par l'IA apparaît progressivement, mot par mot. Crée l'anticipation positive définie dans nos objectifs émotionnels.

**Patterns visuels :**

- **Typographie premium (Notion/Linear)** — Police soignée, hiérarchie de tailles claire, espacement généreux. L'output documentaire de Projex doit avoir cette qualité typographique pour la crédibilité.
- **Palette neutre + accents (Linear)** — Interface sobre avec des accents de couleur pour les actions et les statuts. Évite le bruit visuel tout en guidant l'attention.
- **Micro-animations purposeful (Linear)** — Transitions fluides entre les états (ouvert/fermé, chargement/chargé). Chaque animation a une fonction, jamais décorative.

### Anti-Patterns to Avoid

1. **La surcharge de configuration (Jira)** — Demander à l'utilisateur de configurer avant de produire. Projex doit fonctionner out-of-the-box avec des défauts intelligents. Configuration = optionnel, pas prérequis.

2. **L'IA en silo (ChatGPT standalone)** — L'IA dans une fenêtre séparée, déconnectée du contenu. L'IA de Projex doit être contextuelle, intégrée au flux de travail, pas un outil à côté.

3. **Le mur de texte sans hiérarchie** — La documentation générée doit avoir une structure visuelle claire dès la première seconde. Jamais un bloc de texte monolithique sans titres, listes, ou mise en forme.

4. **Le confirm dialog anxiogène** — "Êtes-vous sûr de vouloir regénérer ? Les modifications seront perdues." → À remplacer par des actions réversibles silencieuses (undo) conformément à notre principe "coût d'essai zéro".

5. **La lenteur perceptible (Jira legacy)** — Chaque interaction lente érode la confiance. Si une opération prend du temps, le feedback visuel doit commencer immédiatement (skeleton, streaming, spinner contextuel).

### Design Inspiration Strategy

**Adopter :**

- **L'édition inline block-based (Notion)** — Chaque section de documentation = un bloc éditable en place. Cohérent avec notre architecture section par section.
- **La vitesse perçue et les micro-animations (Linear)** — Feedback instantané, transitions fluides, animations purposeful. Soutient l'émotion "confiance décontractée".
- **Le streaming IA contextuel (Notion AI)** — Génération progressive intégrée au flux de travail. Soutient l'émotion "anticipation excitée".

**Adapter :**

- **La command palette (Linear)** — Adapter pour les actions Projex : switcher de projet, lancer une génération, copier un prompt, inviter un reviewer. Simplifier pour le niveau tech intermédiaire de Karim.
- **Le système de templates (Notion)** — Non pas des templates de pages, mais des templates de description projet qui accélèrent le premier input. Le mode guidé remplace les templates.
- **La collaboration (Figma)** — Pas de temps réel au MVP, mais le partage reviewer doit donner la même sensation "source de vérité unique" — le reviewer voit exactement ce que le PM a produit.

**Éviter :**

- **La complexité de Jira** — Jamais plus de 3 clics pour une action courante. Pas de configuration obligatoire. Pas de menus imbriqués.
- **L'IA déconnectée** — L'IA ne vit pas dans un chat séparé. Elle est intégrée à chaque section, chaque action de génération.
- **Le perfectionnisme imposé** — Pas de warning, pas de "incomplet", pas de rouge. L'interface encourage l'itération, pas la perfection du premier coup.

## Design System Foundation

### Design System Choice

**Shadcn/ui (Radix Primitives + Tailwind CSS)** comme fondation principale, complété par **Framer Motion** pour les animations premium.

- **Shadcn/ui** — Composants copiés dans le projet (`/packages/ui`), pas de dépendance externe verrouillante. Chaque composant est modifiable à 100%. Accessibilité native via Radix Primitives (WCAG 2.1 AA built-in : focus management, aria attributes, keyboard navigation).
- **Framer Motion** — Bibliothèque d'animations pour les micro-interactions Linear-like : transitions de page, apparition de contenu, streaming IA, feedback d'actions. Intégration native React, API déclarative.
- **Tailwind CSS** — Utilitaire CSS déjà dans la stack technique. Design tokens via `tailwind.config.ts`. Responsive-first. Pas de CSS custom sauf cas exceptionnels.

### Rationale for Selection

1. **Contrôle total sans brand existante** — Pas d'identité visuelle préexistante = besoin de construire un design unique. Shadcn/ui n'impose aucun "look" — c'est une fondation structurelle, pas un thème. Parfait pour créer l'identité Projex from scratch.

2. **Accessibilité native** — Radix Primitives gère nativement le focus management, les rôles ARIA, la navigation clavier et les annonces screen reader. WCAG 2.1 AA est satisfait au niveau composant sans effort supplémentaire.

3. **Animations premium viables** — Framer Motion s'intègre naturellement avec React/Next.js. Permet les micro-animations purposeful (Linear-like) : transitions layout, animations de liste, feedback visuel instantané, streaming progressif.

4. **Cohérence monorepo** — Les composants Shadcn vivent dans `packages/ui`, partagés entre toutes les apps via le workspace pnpm. Un seul point de vérité pour le design system.

5. **Communauté et écosystème** — Shadcn/ui est le design system le plus adopté dans l'écosystème Next.js. Documentation exhaustive, patterns éprouvés, mises à jour régulières.

### Implementation Approach

**Architecture des composants :**

```
packages/ui/
├── src/
│   ├── components/        # Composants Shadcn customisés
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── dialog.tsx
│   │   └── ...
│   ├── animations/        # Variants Framer Motion partagés
│   │   ├── transitions.ts
│   │   ├── streaming.ts
│   │   └── feedback.ts
│   ├── tokens/            # Design tokens (couleurs, espacements, typo)
│   │   └── index.ts
│   └── index.ts           # Export centralisé
```

**Stratégie d'ajout :**

- Ajouter les composants Shadcn au fur et à mesure des besoins (pas tout d'un coup)
- Chaque composant est customisé selon les tokens Projex avant utilisation
- Les animations sont définies comme variants réutilisables dans `animations/`

**Librairies complémentaires :**

- `@radix-ui/*` — Primitives accessibles (via Shadcn)
- `framer-motion` — Animations et transitions
- `tailwind-merge` + `clsx` — Gestion des classes conditionnelles (déjà inclus par Shadcn)
- `lucide-react` — Icônes cohérentes (recommandé par Shadcn)

### Customization Strategy

**Design Tokens Projex :**

| Token           | Approche                                                                                                      | Inspiration                              |
| --------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| **Couleurs**    | Palette neutre (gris/slate) + 1 accent primaire (bleu/indigo) + accents sémantiques (succès, warning, erreur) | Linear : sobre avec accents fonctionnels |
| **Typographie** | Inter (UI) + police premium pour les titres de documentation générée                                          | Notion : hiérarchie claire, lisibilité   |
| **Espacements** | Échelle 4px (4, 8, 12, 16, 24, 32, 48, 64)                                                                    | Standard, généreux comme Notion          |
| **Radius**      | Moyens (6-8px) pour les cartes et boutons, subtils pour les inputs                                            | Linear : arrondi moderne sans excès      |
| **Ombres**      | Subtiles, multicouches pour la profondeur                                                                     | Linear : ombres discrètes, élégantes     |
| **Animations**  | Durée 150-300ms, easing spring/ease-out, purposeful uniquement                                                | Linear : rapides, fonctionnelles         |

**Thème :**

- Light mode par défaut (priorité MVP)
- Dark mode en V2 (préparé dans les tokens dès le MVP via CSS variables)
- Les tokens sont définis comme CSS custom properties dans `globals.css` (convention Shadcn)

**Composants prioritaires MVP :**

1. Button (variants : primary, secondary, ghost, destructive)
2. Input / Textarea (pour l'input projet)
3. Card (pour les sections de documentation)
4. Dialog / Sheet (pour les modals et panneaux)
5. Toast (pour le feedback : "Copié !", "Regénéré")
6. Skeleton (pour les états de chargement)
7. Tabs (pour la navigation documentation/prompts)
8. Badge (pour les statuts et rôles)
9. Command (pour la command palette Cmd+K)
10. Tooltip (pour les actions secondaires)

## Defining Experience

### The One-Liner

**"Tu décris ton projet et l'IA te fait tes specs."**

C'est l'expérience signature de Projex. Comme "Swipe to match" pour Tinder ou "Share photos that disappear" pour Snapchat. Si cette interaction est réussie, tout le reste suit. Le PM parle (ou écrit), l'IA produit une documentation structurée professionnelle. Magie perçue = adoption.

### User Mental Model

**Le process actuel de Karim (sans Projex) :**

- Ouvre un Google Doc ou Notion vide
- Structure en écrivant au fil de l'eau — pas de template strict, pas de méthode formelle
- Ajoute des sections au fur et à mesure que les idées viennent (vision, users, features...)
- Revient en arrière pour compléter, reformuler, réorganiser
- Le document "grandit" organiquement jusqu'à ce que toutes les sections soient remplies
- Résultat : process long (2-3h), structure variable d'un projet à l'autre, sections parfois oubliées

**Le modèle mental à préserver :**

- L'écriture au fil de l'eau = liberté d'expression. Projex doit préserver ce sentiment via le mode libre (champ texte unique).
- Le PM pense en flux continu, pas en formulaire. L'input ne doit jamais ressembler à un questionnaire rigide.

**Le modèle mental à transformer :**

- "Je structure moi-même" → "L'IA structure pour moi" — le PM décrit, Projex organise. L'effort de structuration passe de l'humain à la machine.
- "J'écris tout" → "J'affine ce qui est généré" — le PM passe de créateur à éditeur/validateur. Gain de temps radical.
- "C'est prêt quand j'ai tout rempli" → "C'est prêt quand toutes les sections sont vertes" — Projex rend la complétion visible et objective, pas subjective.

### Success Criteria

**L'interaction core est réussie quand :**

1. **< 2 minutes d'input → documentation complète** — Le PM décrit son projet (texte libre ou mode guidé), clique "Générer", et obtient une documentation multi-sections en < 30 secondes de génération.

2. **"C'est mieux que ce que j'aurais fait"** — La qualité du premier jet généré dépasse ce que le PM aurait produit manuellement. Structure plus complète, formulation plus claire, sections qu'il aurait oubliées.

3. **Progression visible = confiance** — Le PM voit immédiatement quelles sections sont complètes (indicateur visuel par section). Il sait exactement ce qui reste à faire. "Toutes les sections sont remplies" = prêt à partager.

4. **Regénération sans peur** — Le PM regénère une section insatisfaisante en un clic. Ses modifications manuelles sur les autres sections sont préservées. Coût d'essai = zéro.

5. **Du projet à l'action en < 10 minutes** — De la description initiale aux premiers prompts IA copiables. Le PM peut commencer à coder (ou faire coder) dans la foulée.

### Novel UX Patterns

**Combinaison innovante de patterns familiers :**

Projex n'invente pas un nouveau paradigme — il combine des patterns connus de manière unique :

| Pattern familier          | Source                   | Twist Projex                                                                                 |
| ------------------------- | ------------------------ | -------------------------------------------------------------------------------------------- |
| Champ texte libre         | Google Docs, ChatGPT     | Input qui accepte du texte brut ET déclenche une structuration IA                            |
| Mode conversationnel      | ChatGPT, Notion AI       | Questions guidées qui construisent progressivement le brief (pas un chat générique)          |
| Édition inline            | Notion, Google Docs      | Sections éditables individuellement AVEC bouton "Regénérer" par section                      |
| Indicateur de progression | Formulaires multi-étapes | Complétion par section (pas par étape linéaire) — le PM voit les sections comme un dashboard |
| Copy-to-clipboard         | Code snippets, Figma     | Prompts IA pré-formatés copiables en un clic, prêts pour Claude Code                         |

**Pattern véritablement novel :**

- **La regénération chirurgicale** — Aucun outil existant ne permet de regénérer UNE section d'un document IA tout en préservant les éditions manuelles des autres sections. C'est le pattern unique de Projex.

**Éducation utilisateur minimale :**

- Le PM comprend intuitivement "je décris → l'IA génère" (modèle mental ChatGPT)
- Le PM comprend "je clique pour éditer" (modèle mental Notion)
- La seule éducation nécessaire : montrer que la regénération par section existe et est sans risque

### Experience Mechanics

**1. Initiation — "Nouveau projet"**

- Bouton proéminent "Nouveau projet" sur le dashboard (CTA primaire)
- Deux chemins visibles : "Décrivez votre projet" (mode libre) / "Laissez-nous vous guider" (mode guidé)
- Pas de configuration préalable — le PM commence immédiatement

**2. Input — "Décrire son projet"**

- **Mode libre :** Textarea expansible, placeholder engageant ("Décrivez votre projet comme si vous l'expliquiez à un collègue..."). Le PM colle un brief existant ou écrit spontanément.
- **Mode guidé :** L'IA pose des questions une par une (problème, utilisateurs, vision, stack). Chaque réponse alimente le contexte. Le PM peut switcher vers le mode libre à tout moment.
- **Feedback temps réel :** Compteur de caractères discret, indicateur "suffisant pour générer" quand le contenu atteint un seuil minimum.

**3. Génération — "L'IA produit"**

- Bouton "Générer la documentation" (CTA primaire, activé quand l'input est suffisant)
- **Streaming progressif :** Les sections apparaissent une par une avec animation (slide-in + fade). Le PM voit le document se construire en temps réel.
- **Indicateur de progression :** Barre ou stepper montrant les sections en cours de génération (Vision → Users → Features → Stack → ...)
- **Durée cible :** < 30 secondes pour un document complet. Le streaming commence en < 2 secondes.

**4. Résultat — "Lecture et validation"**

- Document affiché en sections distinctes (cards ou blocs visuels)
- Chaque section a : titre, contenu, bouton "Éditer" (inline), bouton "Regénérer" (icône refresh)
- **Indicateur de complétion global :** Barre ou badges montrant les sections complètes vs. à revoir
- Le PM lit, valide mentalement, identifie les sections à affiner

**5. Raffinement — "Éditer et regénérer"**

- **Édition inline :** Clic sur une section → le contenu devient éditable (textarea inline ou éditeur rich text léger)
- **Regénération :** Bouton "Regénérer" → l'IA regénère UNIQUEMENT cette section. Les autres sections (et leurs éditions manuelles) sont intactes.
- **Undo :** Chaque regénération est réversible (bouton "Annuler" ou Cmd+Z). Version précédente accessible.

**6. Completion — "C'est prêt"**

- Toutes les sections marquées comme "complètes" (validées ou éditées par le PM)
- CTA "Générer les prompts" devient actif
- Le PM génère les prompts IA → copies en un clic → prêt à coder
- Option "Inviter un reviewer" pour partager la documentation

## Visual Design Foundation

### Color System

**Palette principale — Slate + Indigo :**

| Rôle                 | Token                | Valeur indicative     | Usage                                  |
| -------------------- | -------------------- | --------------------- | -------------------------------------- |
| **Background**       | `--background`       | Slate 50 (#f8fafc)    | Fond de page principal                 |
| **Surface**          | `--surface`          | White (#ffffff)       | Cards, sections, panneaux              |
| **Surface elevated** | `--surface-elevated` | White + shadow        | Modals, dropdowns, command palette     |
| **Border**           | `--border`           | Slate 200 (#e2e8f0)   | Séparateurs, contours de cards         |
| **Text primary**     | `--foreground`       | Slate 900 (#0f172a)   | Texte principal, titres                |
| **Text secondary**   | `--muted-foreground` | Slate 500 (#64748b)   | Texte secondaire, labels               |
| **Text tertiary**    | `--muted`            | Slate 400 (#94a3b8)   | Placeholders, hints                    |
| **Primary**          | `--primary`          | Indigo 600 (#4f46e5)  | CTA, liens, actions principales        |
| **Primary hover**    | `--primary-hover`    | Indigo 700 (#4338ca)  | Hover sur actions principales          |
| **Primary subtle**   | `--primary-subtle`   | Indigo 50 (#eef2ff)   | Badges, backgrounds actifs             |
| **Success**          | `--success`          | Emerald 600 (#059669) | Sections complètes, validations        |
| **Warning**          | `--warning`          | Amber 500 (#f59e0b)   | Alertes douces, sections partielles    |
| **Destructive**      | `--destructive`      | Red 600 (#dc2626)     | Actions destructives (suppression)     |
| **AI accent**        | `--ai`               | Violet 500 (#8b5cf6)  | Indicateurs IA (génération, streaming) |

**Principes couleur :**

- Interface monochromatique slate — les couleurs sémantiques ressortent naturellement
- L'indigo est réservé aux actions interactives (CTA, liens, sélections). Jamais décoratif.
- Le violet marque tout ce qui est "IA" — le streaming, les boutons "Regénérer", les indicateurs de génération. Signature visuelle Projex.
- Contraste WCAG AA : tous les textes respectent un ratio minimum de 4.5:1 sur leur fond respectif
- Les valeurs exactes seront affinées pendant l'implémentation (le système de CSS variables Shadcn permet des ajustements sans refactoring)

### Typography System

**Double système typographique — UI dense + Contenu crédible :**

| Contexte                           | Police                    | Rationale                                                                                                                                                                          |
| ---------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Interface (UI)**                 | Inter                     | Sans-serif géométrique, excellente lisibilité en petites tailles, parfaite pour les interfaces denses. Standard des SaaS premium (Linear, Vercel). Variable font pour performance. |
| **Contenu généré (documentation)** | Libre Baskerville ou Lora | Serif classique, crédibilité "rapport professionnel". Différencie visuellement le contenu généré de l'UI. Le reviewer perçoit un document structuré, pas une interface.            |
| **Code / Prompts**                 | JetBrains Mono            | Monospace moderne, ligatures. Pour les blocs de prompts IA copiables.                                                                                                              |

**Échelle typographique (UI dense) :**

| Token       | Taille | Line-height | Usage                                                   |
| ----------- | ------ | ----------- | ------------------------------------------------------- |
| `text-xs`   | 11px   | 16px        | Labels tertiaires, badges                               |
| `text-sm`   | 13px   | 18px        | Texte secondaire, metadata                              |
| `text-base` | 14px   | 20px        | Texte principal UI (plus petit que défaut pour densité) |
| `text-lg`   | 16px   | 24px        | Sous-titres, emphase                                    |
| `text-xl`   | 18px   | 26px        | Titres de sections                                      |
| `text-2xl`  | 22px   | 30px        | Titres de pages                                         |
| `text-3xl`  | 28px   | 36px        | Titres héros (landing, onboarding)                      |

**Échelle typographique (contenu documentaire) :**

| Élément        | Police | Taille | Line-height                               |
| -------------- | ------ | ------ | ----------------------------------------- |
| H1 document    | Serif  | 28px   | 36px                                      |
| H2 document    | Serif  | 22px   | 30px                                      |
| H3 document    | Serif  | 18px   | 26px                                      |
| Body document  | Serif  | 16px   | 28px (1.75 — aéré pour lisibilité longue) |
| Liste / bullet | Serif  | 16px   | 26px                                      |

**Principes typographiques :**

- L'UI est dense (14px base) — maximise l'information visible dans le dashboard et les listes
- Le contenu documentaire est aéré (16px, line-height 1.75) — optimisé pour la lecture longue et la crédibilité
- La transition UI → contenu est marquée visuellement (changement de police = changement de contexte)
- Font-weight utilisé pour la hiérarchie : Regular (400), Medium (500), Semibold (600). Pas de Bold (700) pour éviter la lourdeur.

### Spacing & Layout Foundation

**Système d'espacement dense :**

| Token      | Valeur | Usage                                                   |
| ---------- | ------ | ------------------------------------------------------- |
| `space-1`  | 4px    | Espacement minimal (entre icône et label)               |
| `space-2`  | 8px    | Espacement interne compact (padding de badges)          |
| `space-3`  | 12px   | Espacement standard (padding de boutons, gap de listes) |
| `space-4`  | 16px   | Espacement de sections (padding de cards)               |
| `space-5`  | 20px   | Séparation entre groupes de contenu                     |
| `space-6`  | 24px   | Espacement entre sections majeures                      |
| `space-8`  | 32px   | Séparation de blocs (entre cards sur le dashboard)      |
| `space-12` | 48px   | Séparation de zones (header ↔ contenu)                  |
| `space-16` | 64px   | Marges de page                                          |

**Layout grid :**

- **Desktop :** Layout 12 colonnes, max-width 1280px, sidebar fixe 240px + contenu fluide
- **Tablet :** Sidebar collapsible (overlay), contenu pleine largeur
- **Mobile :** Navigation bottom bar, contenu pleine largeur, pas de sidebar

**Densité par zone :**

| Zone                              | Densité | Rationale                                                                                                          |
| --------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------ |
| **Dashboard / listes de projets** | Haute   | Maximiser les projets visibles (Linear-like). Lignes compactes, metadata inline.                                   |
| **Éditeur de documentation**      | Moyenne | Le contenu documentaire a besoin de respirer (serif + line-height aéré). Les contrôles d'édition restent compacts. |
| **Vue reviewer**                  | Basse   | Maximum de lisibilité. Le reviewer ne produit pas — il lit. Marges généreuses, contenu centré.                     |
| **Command palette / modals**      | Haute   | Accès rapide, pas de scroll inutile. Items compacts avec raccourcis clavier visibles.                              |

**Border radius :**

- `radius-sm` : 4px (inputs, small elements)
- `radius-md` : 6px (buttons, badges)
- `radius-lg` : 8px (cards, modals)
- `radius-full` : 9999px (avatars, pills)

**Ombres :**

- `shadow-sm` : 0 1px 2px rgba(0,0,0,0.05) — Boutons, inputs
- `shadow-md` : 0 2px 4px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04) — Cards
- `shadow-lg` : 0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04) — Modals, dropdowns
- `shadow-xl` : 0 8px 24px rgba(0,0,0,0.12) — Command palette, overlays

### Accessibility Considerations

**WCAG 2.1 AA — Intégré par design :**

| Critère                   | Implémentation                                                                                                                                         |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Contraste texte**       | Minimum 4.5:1 pour le texte normal, 3:1 pour le texte large. Slate 900 sur blanc = 15.4:1. Slate 500 sur blanc = 5.2:1 (AA).                           |
| **Contraste interactif**  | Indigo 600 sur blanc = 5.7:1 (AA). Tous les états (hover, focus, active) maintiennent le ratio.                                                        |
| **Focus visible**         | Ring Indigo 600 de 2px avec offset de 2px. Visible sur tous les fonds. Focus-visible uniquement (pas sur click souris).                                |
| **Tailles de cible**      | Minimum 44x44px pour les cibles tactiles (mobile). 32px minimum pour les boutons desktop.                                                              |
| **Hiérarchie sémantique** | Un seul H1 par page. Structure H1→H2→H3 sans sauts. Landmarks ARIA (main, nav, aside).                                                                 |
| **Navigation clavier**    | Tab order logique. Escape pour fermer modals/overlays. Flèches pour naviguer les listes. Enter pour activer.                                           |
| **Animations**            | `prefers-reduced-motion: reduce` respecté. Toutes les animations Framer Motion désactivables. Pas d'animation obligatoire pour comprendre l'interface. |
| **Contenu dynamique**     | `aria-live` pour les contenus générés par l'IA (streaming). Status updates annoncés aux screen readers.                                                |

## Design Direction Decision

### Design Directions Explored

Six directions de design ont été explorées, chacune appliquant la fondation visuelle (Slate + Indigo, Inter + Serif, dense) avec une approche différente du layout :

1. **Linear Pure** — Ultra-dense, sidebar fine, tout en lignes compactes. Maximum d'information visible. Navigation ultra-rapide au clavier.
2. **Notion Aéré** — Blocs larges, whitespace généreux. Focus contenu documentaire. L'interface respire.
3. **Split View** — Input gauche, output droite en temps réel. Style IDE. Streaming visible.
4. **Card Dashboard** — Grille de cards avec preview et progression visuelle. Vue d'ensemble immédiate.
5. **Conversational** — Interface chat pour le mode guidé, documentation en construction à droite. Le PM dialogue, la doc émerge.
6. **Document-First** — Le document centré comme vue principale, outils en toolbar flottante. Focus lisibilité et crédibilité.

Un fichier HTML interactif avec les 6 mockups et un tableau comparatif est disponible : `ux-design-directions.html`.

### Chosen Direction

**Approche hybride combinant les directions 1 (Linear), 3 (Split View) et 6 (Document-First)** — chaque direction s'applique à une phase différente du cycle d'usage :

- **Dashboard / Navigation → Linear Pure (D1)** — Sidebar compacte 200px avec les projets récents, favoris, équipe. Zone principale en lignes denses avec colonnes (projet, statut, sections, prompts, date). Cmd+K pour la command palette. Maximum de projets visibles, navigation ultra-rapide.

- **Création / Génération → Split View (D3)** — Panneau gauche : textarea expansible pour la description projet (mode libre) ou interface conversationnelle (mode guidé). Panneau droit : sections de documentation apparaissant en streaming progressif. Barre de progression visible. Le PM voit sa documentation se construire en temps réel.

- **Lecture / Édition / Review → Document-First (D6)** — Document centré en colonne unique (max 720px), typographie serif pour le contenu généré. Toolbar flottante avec les actions (éditer, regénérer, copier, partager). Sections hover-editable. Badge de progression en haut. Le reviewer voit un document crédible et professionnel.

### Design Rationale

1. **Cohérence avec le flow naturel** — Chaque phase d'usage a un besoin différent : scanner (dense), créer (split), lire (document). L'interface s'adapte au contexte plutôt que de forcer un layout unique.

2. **Densité adaptative** — Le dashboard est dense (Linear) pour les power users multi-projets. L'éditeur est split pour le feedback temps réel. La lecture est aérée pour la crédibilité. La densité suit la fonction.

3. **Expérience IA visible** — Le Split View rend la génération IA spectaculaire (streaming visible). Le Document-First rend l'output crédible (le reviewer ne voit pas "une interface", il voit "un document"). Le meilleur des deux mondes.

4. **Responsive naturel** — Linear (D1) se collapse en bottom nav sur mobile. Split View (D3) se stack verticalement. Document-First (D6) est déjà single-column. Pas de layout impossible à adapter.

### Implementation Approach

**Transitions entre modes :**

- Dashboard → Projet : navigation standard (clic sur une ligne du dashboard)
- Projet vue Document-First par défaut (le document est la "home" d'un projet)
- Bouton "Modifier l'input" dans la toolbar → bascule en Split View pour relancer la génération
- Sidebar Linear présente à tous les niveaux (collapsible) pour la navigation rapide entre projets

**Composants partagés :**

- La sidebar Linear est persistante (composant global, collapsible)
- Le Split View est un mode temporaire (actif pendant la création/regénération)
- Le Document-First est le mode par défaut de consultation d'un projet
- La toolbar flottante du Document-First contient les actions Regénérer, Éditer, Prompts, Partager

**Mapping des directions par route :**

| Route                  | Direction           | Layout                                    |
| ---------------------- | ------------------- | ----------------------------------------- |
| `/dashboard`           | D1 — Linear Pure    | Sidebar + liste dense                     |
| `/project/:id/create`  | D3 — Split View     | Input gauche / Output droite              |
| `/project/:id`         | D6 — Document-First | Colonne centrée + toolbar                 |
| `/project/:id/prompts` | D6 — Document-First | Même layout, onglet Prompts               |
| `/project/:id/share`   | D6 — Document-First | Vue lecture seule, sans toolbar d'édition |

## User Journey Flows

### Journey 1 — Karim, le PM : du sign-up au premier prompt copié

**Objectif :** Inscription → premier projet documenté → premiers prompts copiés en < 30 minutes.

**Entry points :** Landing page (SEO, bouche-à-oreille, lien partagé)

```mermaid
flowchart TD
    A[Landing page Projex] --> B{Déjà un compte ?}
    B -->|Non| C[CTA "Commencer gratuitement"]
    B -->|Oui| D[CTA "Se connecter"]

    C --> E{Méthode d'inscription}
    E -->|OAuth Google| F[Connexion Google → compte créé]
    E -->|Email| G[Email + mot de passe → email de vérification]
    G --> H[Clic lien vérification]
    H --> F
    D --> F

    F --> I[Dashboard vide — état empty state]
    I --> J[CTA proéminent "Créer mon premier projet"]
    J --> K[Split View : Input à gauche]

    K --> L{Mode d'input}
    L -->|Commence à écrire| M[Mode libre — textarea]
    L -->|Clique "Me guider"| N[Mode guidé — questions IA]
    M --> O{Input suffisant ?}
    N --> P[Questions progressives 1→6]
    P --> Q[Réponses compilées en brief]
    Q --> O

    O -->|Non — indicateur jaune| R[Suggestion : "Ajoutez des détails sur..." ou "Passer en mode guidé ?"]
    R --> L
    O -->|Oui — indicateur vert| S[CTA "Générer la documentation" activé]

    S --> T[Clic Générer]
    T --> U[Split View droite : streaming progressif]
    U --> V[Sections apparaissent une par une]
    V --> W[Génération complète — toutes sections vertes]

    W --> X[Transition → Document-First view]
    X --> Y{Action du PM}
    Y -->|Lire| Z[Scroll et lecture section par section]
    Y -->|Éditer| AA[Clic section → édition inline]
    Y -->|Regénérer| AB[Bouton regénérer → nouvelle version section]
    AB --> AC{Satisfait ?}
    AC -->|Non| AD[Undo ou re-regénérer]
    AD --> AB
    AC -->|Oui| Y

    Z --> AE[Toutes sections validées]
    AA --> AE
    AE --> AF[CTA "Générer les prompts"]
    AF --> AG[Prompts IA contextualisés générés]
    AG --> AH[Copier un prompt en 1 clic]
    AH --> AI[Toast "Copié ! Collez dans Claude Code"]

    AE --> AJ[CTA "Inviter un reviewer"]
    AJ --> AK[Saisir email → envoyer lien unique]
    AK --> AL[Retour dashboard avec projet listé]
```

**Points de décision critiques :**

| Point              | Décision utilisateur      | Design UX                                                                                                                      |
| ------------------ | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Mode d'input       | Libre vs Guidé            | Le mode libre est le défaut. Le mode guidé est **proposé** si l'input est < seuil minimum ou via un bouton visible "Me guider" |
| Qualité de l'input | Suffisant pour générer ?  | Indicateur progressif (rouge → jaune → vert). Suggestions contextuelles si insuffisant. Jamais bloquant.                       |
| Post-génération    | Lire / Éditer / Regénérer | Document-First avec actions hover sur chaque section. Aucune action n'est obligatoire — le PM peut partager immédiatement.     |
| Regénération       | Garder ou annuler         | Undo immédiat disponible. Pas de dialog de confirmation. Coût d'essai = zéro.                                                  |

**Moments émotionnels clés :**

- **Empty state dashboard** → Accueillant, pas vide. CTA clair, micro-copy engageant.
- **Premier streaming** → Anticipation excitée. Les sections apparaissent avec animation. "Wow, c'est rapide."
- **Lecture du résultat** → Fierté assistée. Typographie serif, mise en page professionnelle.
- **Premier prompt copié** → Satisfaction d'efficacité. Toast de confirmation, sentiment "prêt à agir".

---

### Journey 2 — Le Reviewer : du lien à la validation

**Objectif :** Le reviewer (client/stakeholder) accède à la documentation, crée un compte light, consulte et valide.

**Entry point :** Email d'invitation avec lien unique

```mermaid
flowchart TD
    A[Email d'invitation de Karim] --> B[Clic sur le lien unique]
    B --> C[Page de preview — aperçu du projet]
    C --> D[Titre du projet + résumé visible]
    D --> E{A un compte Projex ?}

    E -->|Non| F[CTA "Créer un compte pour accéder"]
    E -->|Oui| G[CTA "Se connecter"]
    F --> H{Méthode d'inscription light}
    H -->|OAuth Google| I[Compte light créé — rôle Reviewer]
    H -->|Email| J[Email + mot de passe rapide]
    J --> I
    G --> I

    I --> K[Accès au projet — Document-First view lecture seule]
    K --> L[Navigation sections via badges de progression en haut]
    L --> M{Action du reviewer}

    M -->|Lire| N[Scroll section par section — typographie serif]
    M -->|Consulter une section| O[Clic badge → scroll ancré à la section]

    N --> P[Fin de lecture]
    O --> P

    P --> Q[Retour dashboard reviewer]
    Q --> R[Liste des projets auxquels il est invité]
    R --> S{Limites du plan}
    S -->|Plan gratuit du PM| T[Accès lecture seule, pas de commentaires]
    S -->|Plan Pro du PM| U[Accès lecture + commentaires inline]
    S -->|Plan Team du PM| V[Accès lecture + commentaires + export PDF]
```

**Principes UX reviewer :**

| Principe                          | Implémentation                                                                                                                                    |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Zéro friction avant la valeur** | Le reviewer voit un aperçu du projet AVANT de créer un compte. La valeur est visible immédiatement.                                               |
| **Compte light**                  | Inscription minimale (email ou OAuth). Pas de choix de plan, pas de configuration. Le rôle est automatiquement "Reviewer".                        |
| **Document-First pur**            | Pas de sidebar, pas d'outils d'édition. Colonne centrée, typographie serif, max lisibilité. Le reviewer voit un "document", pas une "interface".  |
| **Crédibilité du PM**             | La qualité visuelle de la documentation reflète le professionnalisme du PM. C'est le moment "C'est impressionnant, ce projet est bien structuré." |
| **Limites par plan**              | Les fonctionnalités reviewer dépendent du plan du PM qui invite (pas du reviewer). Le reviewer ne paie rien.                                      |

---

### Journey 3 — L'Admin : gestion d'équipe et vue d'ensemble

**Objectif :** L'admin crée un espace équipe, invite des membres, attribue des rôles et suit les projets.

**Entry point :** Dashboard après inscription (flow identique à Karim, puis upgrade)

```mermaid
flowchart TD
    A[Dashboard — utilisateur existant] --> B[Menu Paramètres / Équipe]
    B --> C{Espace équipe existe ?}

    C -->|Non| D[CTA "Créer un espace équipe"]
    D --> E[Nom de l'équipe + plan choisi]
    E --> F[Espace équipe créé]
    C -->|Oui| F

    F --> G[Vue Membres de l'équipe]
    G --> H[CTA "Inviter un membre"]
    H --> I[Saisir email + choisir rôle]
    I --> J{Rôle assigné}
    J -->|PM| K[Peut créer des projets, éditer, inviter reviewers]
    J -->|Membre| L[Peut voir les projets assignés, consulter]
    J -->|Admin| M[Peut gérer les membres, voir tous les projets]

    K --> N[Email d'invitation envoyé]
    L --> N
    M --> N

    N --> O[Dashboard Admin — vue d'ensemble]
    O --> P[Liste de tous les projets de l'équipe]
    P --> Q[Colonnes : Projet / Créateur / Statut / Sections / Dernière modif]

    Q --> R{Action admin}
    R -->|Filtrer| S[Par créateur, par statut, par date]
    R -->|Voir un projet| T[Clic → Document-First view]
    R -->|Gérer les accès| U[Modifier rôle / Révoquer accès]
    R -->|Suivre l'activité| V[Vue timeline : dernières actions par projet]
```

**Spécificités admin :**

| Aspect                             | Design                                                                                                                      |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Dashboard enrichi**              | Le dashboard admin = dashboard Linear (D1) avec colonnes supplémentaires (créateur, équipe). Même densité, plus de données. |
| **Gestion des rôles**              | 3 rôles : Admin, PM, Membre. Assignation simple par dropdown lors de l'invitation.                                          |
| **Vue d'ensemble**                 | Tous les projets de l'équipe visibles. Filtres par créateur, statut, date. Tri par colonnes.                                |
| **Pas de configuration excessive** | L'espace équipe fonctionne dès la création. Pas de "setup wizard" de 10 étapes. Nom + plan = prêt.                          |

---

### Journey Patterns

**Patterns transversaux identifiés :**

**1. Pattern "Preview → Inscription → Accès"**

- Utilisé pour : Reviewer (preview projet), futur PM (landing page)
- Principe : montrer la valeur AVANT de demander un compte
- Implémentation : pages accessibles sans auth avec CTA contextuel

**2. Pattern "Mode par défaut + suggestion"**

- Utilisé pour : Mode libre/guidé, actions post-génération
- Principe : un défaut intelligent + suggestion non-bloquante si nécessaire
- Implémentation : le mode libre est le défaut. Le mode guidé est **proposé** (badge ou CTA secondaire), pas imposé

**3. Pattern "Action → Feedback instantané → Undo"**

- Utilisé pour : Regénération, copie de prompt, invitation
- Principe : chaque action a un feedback en < 100ms et est réversible
- Implémentation : Toast confirmant l'action + bouton Undo dans le toast (3s)

**4. Pattern "Progressive disclosure"**

- Utilisé pour : Dashboard (résumé → détail projet), Documentation (badges → sections)
- Principe : l'information se révèle progressivement sans surcharge
- Implémentation : clic pour approfondir, jamais de scroll infini de données

### Flow Optimization Principles

1. **< 3 clics pour toute action courante** — Créer un projet : 1 clic. Copier un prompt : 1 clic. Inviter un reviewer : 2 clics. Regénérer une section : 1 clic.

2. **Zéro étape obligatoire non-productive** — Pas de tutorial forcé, pas de onboarding wizard, pas de "tour guidé". L'empty state du dashboard EST l'onboarding.

3. **Chaque écran a un CTA primaire évident** — Dashboard : "Nouveau projet". Split View : "Générer". Document-First : "Prompts" ou "Partager". L'utilisateur sait toujours quoi faire ensuite.

4. **Les erreurs sont des suggestions** — Input trop court : "Ajoutez des détails sur les utilisateurs cibles" (pas "Erreur : input insuffisant"). Génération échouée : "Hmm, réessayons" + bouton retry. Jamais de message d'erreur technique.

5. **Les transitions entre vues sont animées et contextuelles** — Dashboard → Split View : slide-in du panneau input. Split View → Document-First : le contenu "slide" vers le centre. Framer Motion layout animations pour la continuité visuelle.

## Component Strategy

### Design System Components (Shadcn/ui)

**Composants fondation disponibles et utilisés :**

| Composant Shadcn     | Usage Projex                                                        | Customisation                                                |
| -------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------ |
| **Button**           | CTA "Générer", "Nouveau projet", actions secondaires                | Variants : primary (Indigo), ghost, ai (Violet), destructive |
| **Input / Textarea** | Input projet (mode libre), champs de formulaire                     | Textarea expansible, placeholder engageant, compteur         |
| **Card**             | Conteneur de sections de documentation, cards dashboard             | Border subtle, hover shadow, padding adaptatif               |
| **Dialog / Sheet**   | Modals (invitation, confirmation), panneaux latéraux                | Sheet pour mobile, Dialog pour desktop                       |
| **Toast**            | Feedback : "Copié !", "Section regénérée", "Invitation envoyée"     | Position bottom-right, bouton Undo intégré (3s)              |
| **Skeleton**         | États de chargement (dashboard, sections en attente)                | Shimmer animation, formes adaptées au contenu                |
| **Tabs**             | Navigation Documentation / Prompts / Partage                        | Tabs compactes, style underline                              |
| **Badge**            | Statuts (Complet, En cours, Brouillon), rôles (Admin, PM, Reviewer) | Couleurs sémantiques (success, warning, ai, muted)           |
| **Command**          | Command palette Cmd+K                                               | Actions Projex : projets, générer, copier, inviter           |
| **Tooltip**          | Labels d'actions secondaires, raccourcis clavier                    | Délai 300ms, position auto                                   |
| **Avatar**           | Identité utilisateur (sidebar, header)                              | Initiales + couleur, pas de photo au MVP                     |
| **DropdownMenu**     | Menu contextuel (tri, filtres, actions projet)                      | Items compacts, raccourcis visibles                          |
| **Popover**          | Info contextuelle, filtres avancés                                  | Position auto, arrow                                         |
| **Progress**         | Barre de progression de génération                                  | Couleur AI (Violet) pendant le streaming                     |
| **Table**            | Sous-structure du ProjectRow sur le dashboard                       | Headers fixes, colonnes triables                             |
| **ScrollArea**       | Zones scrollables (sidebar, listes longues)                         | Scrollbar subtle, comportement natif                         |
| **Separator**        | Séparateurs visuels entre groupes                                   | Horizontal et vertical                                       |

### Custom Components

**9 composants custom spécifiques à Projex :**

---

#### 1. ProjectRow

**Purpose :** Ligne dense de projet sur le dashboard Linear (D1). Affiche l'essentiel d'un projet en une ligne.

**Anatomy :**

```
[Nom du projet] [Badge statut] [Progression x/8] [Prompts] [Date modif] [···]
```

**Props :** `project: { name, status, sectionsComplete, totalSections, promptsCount, updatedAt }`

**States :**

- Default : texte Slate 900, fond transparent
- Hover : fond Slate 50, cursor pointer
- Active/Selected : fond Primary-subtle, bordure gauche Primary
- Generating : badge AI animé (pulse), texte AI accent

**Interaction :** Clic → navigation vers `/project/:id`. Menu contextuel via `···` (dupliquer, supprimer, inviter).

**Accessibility :** `role="row"` dans un `role="table"`. Focus visible. Enter pour ouvrir. Aria-label avec nom + statut.

---

#### 2. SplitViewLayout

**Purpose :** Layout split 50/50 pour la phase création/génération (D3). Input à gauche, output à droite.

**Anatomy :**

```
[Header avec tabs/mode]
[Panneau gauche — Input] | [Panneau droite — Output]
```

**Props :** `leftContent: ReactNode, rightContent: ReactNode, resizable?: boolean`

**States :**

- Empty : panneau droit avec placeholder "La documentation apparaîtra ici"
- Generating : panneau droit avec streaming progressif
- Complete : panneau droit avec toutes les sections

**Responsive :** Stack vertical sur mobile/tablet (input en haut, output en bas).

**Accessibility :** `role="region"` pour chaque panneau. Labels ARIA "Zone d'input" / "Documentation générée".

---

#### 3. DocumentSection

**Purpose :** Bloc de section hover-editable dans la vue Document-First (D6). Le composant central de Projex.

**Anatomy :**

```
[Titre section (serif)]
[Contenu documentaire (serif, 16px, line-height 1.75)]
--- hover actions (apparaissent au survol) ---
[Éditer] [Regénérer 🔄] [Copier 📋]
```

**Props :** `section: { id, title, content, status }, onEdit, onRegenerate, onCopy`

**States :**

- Default : contenu lecture seule, actions invisibles
- Hover : actions apparaissent (fade-in 150ms), fond Slate 50 subtil
- Editing : contenu devient textarea inline, boutons Sauvegarder/Annuler
- Regenerating : contenu remplacé par skeleton + indicateur AI (pulse violet)
- Generated : nouveau contenu avec highlight temporaire (1s)
- Comment mode (reviewer) : bulle de commentaire activable au clic sur un paragraphe

**Interaction :** Hover → actions visibles. Clic "Éditer" → mode édition inline. Clic "Regénérer" → regénération immédiate (pas de confirmation). Clic "Copier" → copie section au clipboard + toast.

**Accessibility :** `role="article"` par section. Actions via `aria-label`. Focus-within pour afficher les actions au clavier. `aria-live="polite"` pendant la regénération.

---

#### 4. StreamingText

**Purpose :** Texte qui apparaît progressivement pendant la génération IA. Crée l'anticipation excitée.

**Anatomy :**

```
[Texte visible jusqu'ici][Cursor IA clignotant ▊]
```

**Props :** `stream: AsyncIterable<string>, speed?: 'fast' | 'normal', onComplete?: () => void`

**States :**

- Streaming : texte apparaît caractère par caractère, cursor violet clignotant
- Complete : cursor disparaît (fade-out), texte final stable
- Error : texte s'arrête, message "Hmm, réessayons" + bouton retry

**Animation :** Framer Motion pour le cursor (opacity pulse 0.4→1). Texte via requestAnimationFrame pour fluidité. Respecte `prefers-reduced-motion` (affichage instantané par chunks).

**Accessibility :** `aria-live="polite"` avec debounce (annonce toutes les 2s, pas à chaque caractère). `aria-busy="true"` pendant le streaming.

---

#### 5. ProgressBadges

**Purpose :** Barre de badges cliquables montrant les sections du document avec leur état de complétion.

**Anatomy :**

```
[✓ Vision] [✓ Users] [✓ Features] [⏳ Stack] [○ Architecture] [○ API] [○ Deploy]
```

**Props :** `sections: Array<{ id, name, status: 'complete' | 'generating' | 'pending' }>, onSectionClick`

**States par badge :**

- Complete : fond Success-subtle, texte Success, icône ✓
- Generating : fond AI-subtle, texte AI, animation pulse
- Pending : fond Slate 50, texte Muted

**Interaction :** Clic sur un badge → scroll ancré vers la section correspondante.

**Accessibility :** `role="navigation"` + `aria-label="Sections du document"`. Chaque badge est un lien ancre avec `aria-current` pour la section visible.

---

#### 6. GuidedChat

**Purpose :** Interface conversationnelle pour le mode guidé. L'IA pose des questions, le PM répond, le brief se construit.

**Anatomy :**

```
[Indicateur : Question 3/6]
[Messages IA (bulles gauche, fond AI-subtle)]
[Messages utilisateur (bulles droite, fond Primary)]
[Input + bouton envoyer]
```

**Props :** `questions: Array<GuidedQuestion>, onComplete: (brief: string) => void`

**States :**

- Active : conversation en cours, input actif
- Thinking : indicateur "IA réfléchit..." (3 dots animés)
- Complete : toutes les questions posées, brief compilé, CTA "Voir le résumé"
- Switchable : bouton "Passer en mode libre" toujours visible

**Interaction :** Enter pour envoyer. Le brief se construit progressivement dans le panneau droit (SplitView).

**Accessibility :** `role="log"` pour les messages. `aria-live="polite"` pour les nouvelles questions. Focus automatique sur l'input après chaque réponse.

---

#### 7. PromptBlock

**Purpose :** Bloc de prompt IA copiable. Affiche un prompt contextualisé prêt à être collé dans Claude Code.

**Anatomy :**

```
[Titre du prompt — ex: "Architecture Backend"]
[Contexte : "Basé sur la section Stack Technique"]
[Code block — JetBrains Mono, fond Slate 900]
[Bouton Copier]
```

**Props :** `prompt: { title, context, content, category }, onCopy`

**States :**

- Default : fond sombre, texte clair (dark block dans une page claire)
- Hover : bordure Primary subtle
- Copied : bouton "Copier" → "Copié ✓" (2s) + toast

**Interaction :** Clic "Copier" → clipboard + toast. Le bloc entier est sélectionnable.

**Accessibility :** `role="region"` + `aria-label="Prompt [title]"`. Bouton copier avec `aria-label="Copier le prompt [title]"`.

---

#### 8. InputQualityMeter

**Purpose :** Indicateur de suffisance de l'input projet. Guide le PM vers un input assez riche pour la génération.

**Anatomy :**

```
[Barre de progression colorée — rouge→jaune→vert]
[Label contextuel : "Ajoutez des détails sur les utilisateurs cibles"]
```

**Props :** `inputLength: number, thresholds: { min, good, great }, suggestions: string[]`

**States :**

- Insufficient (rouge) : "Décrivez davantage votre projet" — CTA Générer désactivé
- Minimum (jaune) : "Suffisant pour générer — ajoutez des détails pour un meilleur résultat" — CTA actif
- Good (vert) : "Excellent ! Prêt à générer" — CTA mis en avant
- Suggestion visible si < seuil "good" : "Ajoutez des détails sur : les utilisateurs cibles, la stack technique..."

**Interaction :** Mise à jour en temps réel pendant la saisie. Suggestions cliquables (ajoutent un prompt dans le textarea).

**Accessibility :** `role="progressbar"` avec `aria-valuenow`, `aria-valuemin`, `aria-valuemax`. Label textuel toujours présent (pas uniquement la couleur).

---

#### 9. InlineComment

**Purpose :** Commentaire inline du reviewer sur une section ou un paragraphe. Permet la discussion contextuelle.

**Anatomy :**

```
[Icône commentaire dans la marge — au survol d'un paragraphe]
→ Clic → [Bulle de commentaire]
  [Avatar + Nom reviewer]
  [Textarea commentaire]
  [Bouton Envoyer]
→ Commentaire posté :
  [Avatar] [Nom] [Date]
  [Texte du commentaire]
  [Répondre]
```

**Props :** `sectionId, paragraphIndex, comments: Array<Comment>, onComment, onReply`

**States :**

- Hidden : pas de commentaire, icône invisible
- Hover : icône commentaire apparaît dans la marge du paragraphe
- Composing : bulle ouverte avec textarea + bouton Envoyer
- Has comments : indicateur numérique dans la marge (badge avec nombre)
- Thread : commentaire + réponses en fil

**Disponibilité par plan :**

- Plan gratuit : pas de commentaires (icône non affichée)
- Plan Pro : commentaires activés
- Plan Team : commentaires + résolution de threads

**Accessibility :** `role="complementary"` pour la zone de commentaires. `aria-label="Commentaires sur [section]"`. Focus trap dans la bulle ouverte.

---

### Component Implementation Strategy

**Architecture dans le monorepo :**

```
packages/ui/src/
├── components/          # Shadcn/ui (fondation)
│   ├── button.tsx
│   ├── card.tsx
│   └── ...
├── custom/              # Composants Projex custom
│   ├── project-row.tsx
│   ├── split-view-layout.tsx
│   ├── document-section.tsx
│   ├── streaming-text.tsx
│   ├── progress-badges.tsx
│   ├── guided-chat.tsx
│   ├── prompt-block.tsx
│   ├── input-quality-meter.tsx
│   └── inline-comment.tsx
├── animations/          # Variants Framer Motion
│   ├── transitions.ts
│   ├── streaming.ts
│   └── feedback.ts
└── tokens/
    └── index.ts
```

**Principes de construction :**

- Chaque composant custom est construit **sur** les composants Shadcn (ex: DocumentSection utilise Card, Button, Textarea)
- Les tokens (couleurs, espacements, typo) sont partagés via CSS variables
- Les animations sont des variants Framer Motion réutilisables
- Chaque composant a ses tests unitaires + Storybook stories

### Implementation Roadmap

**Phase 1 — Core (MVP launch) :**

| Composant             | Criticité | Dépendance journey            |
| --------------------- | --------- | ----------------------------- |
| **DocumentSection**   | Bloquant  | J1 Lecture/Édition, J2 Review |
| **StreamingText**     | Bloquant  | J1 Génération                 |
| **SplitViewLayout**   | Bloquant  | J1 Création                   |
| **ProjectRow**        | Bloquant  | J1 Dashboard, J3 Admin        |
| **ProgressBadges**    | Bloquant  | J1, J2 Navigation             |
| **PromptBlock**       | Bloquant  | J1 Prompts                    |
| **InputQualityMeter** | Important | J1 Input                      |

**Phase 2 — Enrichissement (post-launch) :**

| Composant         | Criticité | Dépendance                                                     |
| ----------------- | --------- | -------------------------------------------------------------- |
| **GuidedChat**    | Important | J1 Mode guidé (peut être MVP si le mode guidé est prioritaire) |
| **InlineComment** | Important | J2 Reviewer (Plan Pro)                                         |

**Phase 3 — Optimisation :**

- Variantes responsive de chaque composant
- Dark mode pour tous les composants (tokens préparés dès Phase 1)
- Animations avancées (layout transitions entre vues)

## UX Consistency Patterns

### Button Hierarchy

**Hiérarchie à 5 niveaux — cohérente sur les 3 vues :**

| Niveau          | Variant       | Style                                               | Usage                                                    |
| --------------- | ------------- | --------------------------------------------------- | -------------------------------------------------------- |
| **Primary**     | `primary`     | Fond Indigo 600, texte blanc, shadow-sm             | 1 par écran max. "Générer", "Nouveau projet", "Envoyer"  |
| **AI Action**   | `ai`          | Fond Violet 500, texte blanc, pulse subtil au hover | Actions IA : "Regénérer", "Générer les prompts"          |
| **Secondary**   | `secondary`   | Fond Slate 100, texte Slate 900, border Slate 200   | Actions secondaires : "Annuler", "Retour", "Filtrer"     |
| **Ghost**       | `ghost`       | Fond transparent, texte Slate 600, hover Slate 100  | Actions tertiaires : "Éditer", "Copier", icônes d'action |
| **Destructive** | `destructive` | Fond Red 600, texte blanc                           | Suppression uniquement. Jamais en CTA primaire.          |

**Règles d'application par vue :**

| Vue                     | CTA Primary                | CTA AI                    | Actions Ghost              |
| ----------------------- | -------------------------- | ------------------------- | -------------------------- |
| **Dashboard (D1)**      | "Nouveau projet"           | —                         | Menu `···`, tri, filtres   |
| **Split View (D3)**     | "Générer la documentation" | — pendant génération      | Mode libre/guidé toggle    |
| **Document-First (D6)** | "Partager" ou "Prompts"    | "Regénérer" (par section) | "Éditer", "Copier" (hover) |

**Principes boutons :**

- Un seul bouton Primary visible par écran — l'utilisateur sait toujours quoi faire
- Les boutons AI (Violet) sont réservés exclusivement aux actions de génération IA — signature visuelle Projex
- Les boutons Ghost apparaissent au hover des sections (Document-First) — pas de bruit visuel permanent
- Taille minimum : 32px hauteur (desktop), 44px (mobile/tactile)
- Icône seule acceptée uniquement si Tooltip présent + `aria-label`

### Feedback Patterns

**4 catégories de feedback — chacune avec un pattern visuel distinct :**

#### Toast Notifications (actions utilisateur)

| Type        | Couleur                 | Icône | Durée                    | Undo                            |
| ----------- | ----------------------- | ----- | ------------------------ | ------------------------------- |
| **Success** | Emerald 600 fond subtle | ✓     | 3s                       | Oui (regénération, suppression) |
| **Info**    | Indigo 600 fond subtle  | ℹ     | 3s                       | Non                             |
| **Warning** | Amber 500 fond subtle   | ⚠     | 5s                       | Non                             |
| **Error**   | Red 600 fond subtle     | ✕     | Persist (dismiss manuel) | Non                             |

**Position :** Bottom-right, stack vertical (max 3 visibles).
**Pattern Undo :** Toast avec bouton "Annuler" intégré. L'action destructive est exécutée immédiatement mais réversible pendant 3 secondes. Pas de dialog "Êtes-vous sûr ?".

#### Streaming Feedback (génération IA)

| Phase          | Indicateur                                                  | Durée            |
| -------------- | ----------------------------------------------------------- | ---------------- |
| **Démarrage**  | Skeleton shimmer + label "Génération en cours..."           | 0-2s             |
| **Streaming**  | Texte progressif + cursor violet clignotant (StreamingText) | 2-30s            |
| **Complétion** | Cursor fade-out, badge section passe à ✓ vert               | 300ms transition |
| **Erreur**     | Texte s'arrête, message "Hmm, réessayons" + bouton retry    | Persist          |

#### Inline Feedback (micro-interactions)

| Action                  | Feedback                                           | Durée          |
| ----------------------- | -------------------------------------------------- | -------------- |
| **Copier**              | Bouton "Copier" → "Copié ✓" (texte change) + toast | 2s retour      |
| **Sauvegarder édition** | Bord vert flash sur la section                     | 1s             |
| **Hover section**       | Actions apparaissent (fade-in 150ms)               | Tant que hover |
| **Focus input**         | Border Indigo 600 + ring 2px                       | Tant que focus |
| **Input quality**       | Barre colorée mise à jour en temps réel            | Continu        |

#### Progress Feedback (opérations longues)

| Contexte                | Pattern                                                           |
| ----------------------- | ----------------------------------------------------------------- |
| **Génération document** | ProgressBadges : badges passent de ○ → ⏳ → ✓ section par section |
| **Upload / envoi**      | Progress bar Indigo, pourcentage textuel                          |
| **Invitation reviewer** | Toast "Invitation envoyée à [email]" + email visible              |

**Principes feedback :**

- Chaque action a un feedback visuel en < 100ms (même si l'opération n'est pas terminée)
- Les erreurs sont des suggestions orientées action, jamais des messages techniques
- Le streaming IA utilise toujours le violet comme signature (cursor, indicateur, badge)
- `aria-live="polite"` pour tous les feedbacks dynamiques

### Form Patterns

**3 types de formulaires dans Projex :**

#### Input Projet (cœur de l'expérience)

| Élément                 | Pattern                                                                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Textarea mode libre** | Expansible (auto-grow), placeholder engageant ("Décrivez votre projet comme si vous l'expliquiez à un collègue..."), pas de limite visible |
| **InputQualityMeter**   | Sous le textarea, barre colorée + label contextuel                                                                                         |
| **Mode guidé**          | Questions IA dans GuidedChat, pas un formulaire classique                                                                                  |
| **CTA Générer**         | Désactivé (grisé) si input insuffisant (rouge). Actif dès jaune. Mis en avant au vert.                                                     |

#### Formulaires d'authentification

| Élément            | Pattern                                                                    |
| ------------------ | -------------------------------------------------------------------------- |
| **Inscription**    | OAuth Google (CTA primaire) + email/password (secondaire). 2 champs max.   |
| **Connexion**      | Idem. "Mot de passe oublié" en lien ghost sous le champ.                   |
| **Reviewer light** | Même pattern, contexte "Créez votre compte pour accéder au projet de [PM]" |

#### Formulaires d'action (invitation, settings)

| Élément                 | Pattern                                                           |
| ----------------------- | ----------------------------------------------------------------- |
| **Invitation reviewer** | 1 champ email + bouton "Envoyer". Validation email temps réel.    |
| **Création équipe**     | Nom d'équipe + sélection plan. 2 étapes max.                      |
| **Assignation rôle**    | Dropdown (Admin, PM, Membre). Pas de formulaire — action directe. |

**Principes formulaires :**

- **Validation en temps réel** — L'erreur apparaît dès que l'utilisateur quitte le champ (onBlur), pas au submit. Message sous le champ, texte Red 600.
- **Labels toujours visibles** — Pas de label dans le placeholder. Label au-dessus du champ, texte Slate 700.
- **Messages d'erreur = suggestions** — "Entrez une adresse email valide" (pas "Format invalide"). Texte Red 600 + icône ✕.
- **Auto-focus** — Le premier champ est auto-focused à l'ouverture de chaque formulaire.
- **Submit via Enter** — Tous les formulaires supportent Enter pour soumettre.
- **Pas de champs optionnels au MVP** — Chaque champ présent est nécessaire. Pas de label "(optionnel)".

### Navigation Patterns

**Navigation adaptée aux 3 vues hybrides :**

#### Sidebar (persistante — D1 Linear)

| Élément        | Comportement                                                            |
| -------------- | ----------------------------------------------------------------------- |
| **Largeur**    | 240px desktop, collapsible à 0 (overlay sur tablet, absente sur mobile) |
| **Contenu**    | Logo Projex, projets récents, favoris, équipe (si admin), lien settings |
| **Collapse**   | Bouton chevron ou raccourci `Cmd+\`                                     |
| **État actif** | Fond Primary-subtle + bordure gauche Primary sur le projet actif        |
| **Mobile**     | Remplacée par bottom bar : Dashboard, Projets, Nouveau, Settings        |

#### Command Palette (Cmd+K)

| Élément        | Comportement                                                                |
| -------------- | --------------------------------------------------------------------------- |
| **Activation** | `Cmd+K` ou clic sur l'icône recherche dans la sidebar                       |
| **Catégories** | Projets, Actions ("Nouveau projet", "Générer", "Copier prompt"), Navigation |
| **Recherche**  | Fuzzy search sur les noms de projets et les actions                         |
| **Raccourcis** | Affichés à droite de chaque item (ex: `Cmd+N` pour nouveau projet)          |
| **Navigation** | Flèches haut/bas pour naviguer, Enter pour sélectionner, Escape pour fermer |

#### Tabs (intra-projet — D6 Document-First)

| Tab               | Contenu                                        | Icône |
| ----------------- | ---------------------------------------------- | ----- |
| **Documentation** | Vue Document-First avec sections éditables     | 📄    |
| **Prompts**       | Liste des PromptBlock copiables                | ⚡    |
| **Partage**       | Gestion des reviewers invités, lien de partage | 🔗    |

**Style tabs :** Underline active (Indigo 600, 2px), texte Slate 500 inactif → Slate 900 actif. Pas de fond coloré.

#### Breadcrumb / Contexte

| Contexte       | Affichage                                    |
| -------------- | -------------------------------------------- |
| **Dashboard**  | Pas de breadcrumb (page racine)              |
| **Projet**     | `Dashboard > [Nom du projet]` dans le header |
| **Split View** | `Dashboard > [Nom du projet] > Création`     |

**Principes navigation :**

- **Retour toujours accessible** — Logo cliquable → Dashboard. Bouton retour visible dans les sous-pages.
- **Position stable** — La sidebar ne bouge pas, les tabs ne bougent pas. Seul le contenu change.
- **Raccourcis clavier** — `Cmd+K` (palette), `Cmd+N` (nouveau projet), `Cmd+\` (sidebar), `Escape` (fermer overlay)
- **Pas de navigation profonde** — Maximum 2 niveaux : Dashboard → Projet. Pas de sous-sous-pages.

### Modal & Overlay Patterns

**3 types d'overlays dans Projex :**

| Type        | Composant      | Usage                                 | Fermeture                      |
| ----------- | -------------- | ------------------------------------- | ------------------------------ |
| **Dialog**  | Shadcn Dialog  | Confirmations, informations courtes   | Escape, clic outside, bouton X |
| **Sheet**   | Shadcn Sheet   | Panneaux latéraux (settings, détails) | Escape, clic outside, bouton X |
| **Command** | Shadcn Command | Command palette Cmd+K                 | Escape, sélection              |

**Règles d'usage :**

| Règle                                                  | Application                                                                                      |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| **Pas de confirm dialog pour les actions réversibles** | "Regénérer" → pas de modal. "Copier" → pas de modal. L'undo dans le toast suffit.                |
| **Confirm dialog pour les actions destructives**       | "Supprimer le projet" → Dialog avec titre clair, description de la conséquence, CTA destructive. |
| **Sheet pour les formulaires**                         | Invitation reviewer → Sheet latérale droite. Settings → Sheet latérale droite.                   |
| **Dialog pour les décisions**                          | "Choisir un plan" → Dialog centrée avec les options.                                             |

**Pattern Dialog de suppression :**

```
Titre : "Supprimer [nom du projet] ?"
Description : "Cette action est irréversible. Toute la documentation et les prompts seront supprimés."
[Annuler (secondary)]  [Supprimer (destructive)]
```

**Principes overlays :**

- Focus trap actif — Tab ne sort pas de l'overlay
- Fond overlay : rgba(0,0,0,0.5) avec backdrop-blur 4px
- Animation : fade-in 150ms + scale 0.95→1 (Dialog), slide-in 200ms (Sheet)
- `aria-modal="true"`, `role="dialog"`, titre via `aria-labelledby`

### Empty States & Loading States

#### Empty States

| Contexte                                | Contenu                                                            | CTA                                         |
| --------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------- |
| **Dashboard — premier usage**           | Illustration simple + "Bienvenue ! Créez votre premier projet."    | "Créer mon premier projet" (primary, large) |
| **Dashboard — pas de résultats filtre** | "Aucun projet ne correspond à vos filtres."                        | "Réinitialiser les filtres" (ghost)         |
| **Prompts — pas encore générés**        | "Générez d'abord votre documentation pour obtenir les prompts IA." | "Aller à la documentation" (secondary)      |
| **Reviewers — aucun invité**            | "Invitez un reviewer pour obtenir du feedback."                    | "Inviter un reviewer" (primary)             |
| **Commentaires — aucun**                | "Pas encore de commentaires sur cette section."                    | — (pas de CTA)                              |

**Principes empty states :**

- Toujours un message explicatif + un CTA pour sortir de l'état vide
- Ton décontracté et encourageant (pas "Aucun élément trouvé")
- L'empty state du dashboard EST l'onboarding — pas de wizard séparé
- Illustration optionnelle (simple, monochromatique Slate)

#### Loading States

| Contexte                   | Pattern                                             | Durée typique |
| -------------------------- | --------------------------------------------------- | ------------- |
| **Navigation entre pages** | Skeleton layout (sidebar fixe, contenu en skeleton) | < 500ms       |
| **Chargement dashboard**   | Skeleton ProjectRow (6 lignes)                      | < 1s          |
| **Génération IA**          | StreamingText + ProgressBadges animés               | 5-30s         |
| **Sauvegarde**             | Pas de loading visible (optimistic UI)              | < 200ms       |
| **Upload / envoi**         | Progress bar Indigo + pourcentage                   | Variable      |

**Principes loading :**

- **Skeleton > Spinner** — Toujours utiliser des squelettes qui imitent la forme du contenu à venir. Jamais de spinner pleine page.
- **Optimistic UI** — Les sauvegardes (édition inline, commentaire) sont appliquées immédiatement côté client. Rollback silencieux en cas d'échec.
- **Streaming immédiat** — La génération IA commence le streaming en < 2 secondes. Le PM voit du contenu apparaître immédiatement.
- **Shimmer animation** — Les skeletons ont un shimmer (gradient animé) pour indiquer l'activité. Respecte `prefers-reduced-motion`.

### Search & Filtering Patterns

#### Command Palette (recherche globale)

| Aspect         | Implémentation                                        |
| -------------- | ----------------------------------------------------- |
| **Activation** | `Cmd+K` depuis n'importe où                           |
| **Recherche**  | Fuzzy search sur noms de projets, actions, navigation |
| **Résultats**  | Groupés par catégorie (Projets, Actions, Navigation)  |
| **Sélection**  | Flèches + Enter, ou clic                              |
| **Vide**       | "Aucun résultat pour '[query]'"                       |

#### Filtrage Dashboard

| Filtre              | Type                                                | Position                        |
| ------------------- | --------------------------------------------------- | ------------------------------- |
| **Par statut**      | Boutons toggle (Tous, Brouillon, En cours, Complet) | Au-dessus de la liste           |
| **Par date**        | Tri par colonne (clic header)                       | Header de la colonne Date       |
| **Par créateur**    | Dropdown (admin uniquement)                         | Au-dessus de la liste           |
| **Recherche texte** | Input avec icône 🔍                                 | Au-dessus de la liste, à droite |

**Principes recherche/filtrage :**

- Les filtres sont combinables (statut + recherche texte)
- Le compteur de résultats est toujours visible ("12 projets" → "3 projets")
- Les filtres actifs sont visibles sous forme de badges avec bouton ✕ pour les retirer
- La recherche dans la command palette est instantanée (client-side pour les projets)

### Additional Patterns

#### Keyboard Shortcuts

| Raccourci | Action                                 | Contexte                |
| --------- | -------------------------------------- | ----------------------- |
| `Cmd+K`   | Command palette                        | Global                  |
| `Cmd+N`   | Nouveau projet                         | Global                  |
| `Cmd+\`   | Toggle sidebar                         | Global                  |
| `Cmd+C`   | Copier section/prompt (si sélectionné) | Document-First          |
| `Escape`  | Fermer overlay / annuler édition       | Global                  |
| `Enter`   | Soumettre formulaire / envoyer message | Formulaires, GuidedChat |
| `Tab`     | Navigation séquentielle                | Global                  |

#### Responsive Breakpoints

| Breakpoint  | Largeur    | Layout                                     |
| ----------- | ---------- | ------------------------------------------ |
| **Mobile**  | < 768px    | Bottom bar, pas de sidebar, stack vertical |
| **Tablet**  | 768-1024px | Sidebar overlay, Split View stacké         |
| **Desktop** | > 1024px   | Sidebar fixe, Split View côte à côte       |

#### Tone of Voice (micro-copy)

| Contexte        | Ton                       | Exemple                                             |
| --------------- | ------------------------- | --------------------------------------------------- |
| **CTA**         | Direct, actionnable       | "Générer", "Copier", "Inviter" (pas "Cliquez ici")  |
| **Empty state** | Encourageant, décontracté | "Créez votre premier projet !"                      |
| **Erreur**      | Suggestion, pas blame     | "Ajoutez des détails sur les utilisateurs"          |
| **Succès**      | Bref, positif             | "Copié !", "Section regénérée"                      |
| **IA en cours** | Naturel, humain           | "Génération en cours..." (pas "Processing request") |

## Responsive Design & Accessibility

### Responsive Strategy

**Philosophie : "Mobile = consulter, Desktop = produire"**

Le responsive n'est pas un scaling uniforme — chaque breakpoint a un rôle fonctionnel différent :

| Device                  | Rôle principal                                   | Expérience                                                                                             |
| ----------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| **Desktop (> 1024px)**  | Production — créer, générer, éditer, administrer | Layout complet : sidebar + contenu principal. Split View côte à côte. Toutes les features accessibles. |
| **Tablet (768-1024px)** | Production légère + consultation                 | Sidebar overlay. Split View stacké. Touch-friendly.                                                    |
| **Mobile (< 768px)**    | Consultation — lire, copier, reviewer            | Bottom bar. Stack vertical. Actions essentielles uniquement. Pas de création de projet.                |

#### Adaptation par vue

**Dashboard (D1 — Linear) :**

| Desktop                                     | Tablet                                                                   | Mobile                                                         |
| ------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Sidebar 240px + liste dense avec 6 colonnes | Sidebar overlay + liste avec 4 colonnes (nom, statut, progression, date) | Bottom bar + liste simplifiée (nom, statut, badge progression) |
| Cmd+K visible                               | Cmd+K accessible                                                         | Icône recherche dans le header                                 |
| ProjectRow complet                          | ProjectRow condensé                                                      | ProjectRow minimal (nom + badge)                               |

**Split View (D3 — Création) :**

| Desktop                            | Tablet                                            | Mobile                                                            |
| ---------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------- |
| 50/50 input gauche / output droite | Stack vertical : input haut / output bas (scroll) | Non disponible — redirection vers desktop/tablet pour la création |
| Panneau resizable                  | Hauteur fixe 40/60                                | —                                                                 |
| Streaming visible en temps réel    | Streaming visible en scroll                       | —                                                                 |

**Document-First (D6 — Lecture/Review) :**

| Desktop                                   | Tablet                                                       | Mobile                                                        |
| ----------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------- |
| Colonne centrée 720px + toolbar flottante | Colonne pleine largeur (padding 24px) + toolbar fixe en haut | Colonne pleine largeur (padding 16px) + toolbar bottom sticky |
| Actions hover sur sections                | Actions tap (long-press ou bouton visible)                   | Actions via bouton ··· par section                            |
| ProgressBadges horizontal scrollable      | ProgressBadges horizontal scrollable                         | ProgressBadges dropdown/select                                |

### Breakpoint Strategy

**Breakpoints Tailwind (standard) :**

| Token | Largeur | Activation                               |
| ----- | ------- | ---------------------------------------- |
| `sm`  | 640px   | Ajustements mineurs (padding, font-size) |
| `md`  | 768px   | Tablet — sidebar overlay, stack vertical |
| `lg`  | 1024px  | Desktop — sidebar fixe, Split View actif |
| `xl`  | 1280px  | Desktop large — max-width du contenu     |
| `2xl` | 1536px  | Ultra-wide — marges additionnelles       |

**Approche mobile-first :**

- Le CSS de base cible mobile (< 640px)
- Les media queries ajoutent de la complexité vers le desktop
- Tailwind classes : `text-sm md:text-base lg:text-lg`

**Breakpoint de fonctionnalité :**

| Feature                   | Mobile                                            | Tablet                 | Desktop            |
| ------------------------- | ------------------------------------------------- | ---------------------- | ------------------ |
| **Créer un projet**       | Bloqué (CTA "Passez sur desktop")                 | Actif (stack vertical) | Actif (Split View) |
| **Lire documentation**    | Actif                                             | Actif                  | Actif              |
| **Copier un prompt**      | Actif                                             | Actif                  | Actif              |
| **Édition inline**        | Limité (tap pour ouvrir mode édition plein écran) | Actif                  | Actif              |
| **Regénération**          | Actif (1 clic)                                    | Actif                  | Actif              |
| **Review + commentaires** | Lecture seule (commentaires en modal)             | Actif                  | Actif              |
| **Command palette**       | Non (remplacé par recherche)                      | Oui                    | Oui                |
| **Sidebar**               | Non (bottom bar)                                  | Overlay                | Fixe               |

### Accessibility Strategy

**Niveau cible : WCAG 2.1 AA — intégré par design, pas en retrofit.**

#### Critères fondamentaux

| Critère WCAG                   | Requis       | Implémentation Projex                                                                                   |
| ------------------------------ | ------------ | ------------------------------------------------------------------------------------------------------- |
| **1.1.1 Non-text Content**     | AA           | Alt text sur toutes les images. Icônes avec `aria-label`. Illustrations décoratives avec `aria-hidden`. |
| **1.3.1 Info & Relationships** | AA           | HTML sémantique (headings, lists, tables). Landmarks ARIA (main, nav, aside, complementary).            |
| **1.4.3 Contrast (Minimum)**   | AA           | 4.5:1 texte normal, 3:1 texte large. Validé pour toute la palette Slate + Indigo.                       |
| **1.4.11 Non-text Contrast**   | AA           | Bordures d'inputs, focus rings, icônes interactives : ratio 3:1 minimum.                                |
| **2.1.1 Keyboard**             | AA           | Toutes les fonctionnalités accessibles au clavier. Tab, Enter, Escape, Flèches.                         |
| **2.4.3 Focus Order**          | AA           | Ordre de tab logique (sidebar → contenu → actions). Focus trap dans les modals.                         |
| **2.4.7 Focus Visible**        | AA           | Ring Indigo 600, 2px, offset 2px. `:focus-visible` uniquement (pas `:focus`).                           |
| **2.5.5 Target Size**          | AAA (adopté) | 44x44px minimum tactile. 32px minimum desktop.                                                          |
| **4.1.2 Name, Role, Value**    | AA           | Tous les composants interactifs ont un nom accessible, un rôle correct, et un état communiqué.          |

#### Accessibilité spécifique au streaming IA

| Situation                 | Problème                                                                  | Solution                                                                                                                                   |
| ------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Génération en cours**   | Le contenu change constamment — les screen readers peuvent être submergés | `aria-live="polite"` avec debounce 2s. Annonce uniquement les sections complètes, pas chaque mot. `aria-busy="true"` pendant le streaming. |
| **Cursor IA clignotant**  | Animation potentiellement dérangeante pour les utilisateurs sensibles     | Respecte `prefers-reduced-motion`. En mode réduit : pas de cursor animé, le texte apparaît par blocs.                                      |
| **ProgressBadges animés** | Le pulse sur le badge "generating" peut distraire                         | `prefers-reduced-motion` : pas de pulse, badge statique avec label "En cours".                                                             |
| **Streaming terminé**     | L'utilisateur ne sait pas quand la génération est finie                   | Annonce screen reader : "Documentation générée. [N] sections disponibles." Focus déplacé vers le premier élément du document.              |

#### Accessibilité par composant custom

| Composant             | Rôle ARIA                        | Interaction clavier                                       | Annonces                                          |
| --------------------- | -------------------------------- | --------------------------------------------------------- | ------------------------------------------------- |
| **ProjectRow**        | `role="row"` dans `role="table"` | Enter → ouvrir. Flèches ↑↓ → naviguer.                    | Nom + statut + progression                        |
| **SplitViewLayout**   | `role="region"` × 2              | Tab entre panneaux. Focus piégé par panneau.              | Labels "Zone d'input" / "Documentation"           |
| **DocumentSection**   | `role="article"`                 | Tab → actions. Enter → activer. Escape → annuler édition. | "Section [titre]. [statut]."                      |
| **StreamingText**     | `aria-live="polite"`             | Pas d'interaction directe.                                | Debounce 2s, sections complètes.                  |
| **ProgressBadges**    | `role="navigation"`              | Flèches ←→ entre badges. Enter → scroll ancré.            | `aria-current` pour la section visible.           |
| **GuidedChat**        | `role="log"`                     | Enter → envoyer.                                          | Nouvelles questions annoncées.                    |
| **PromptBlock**       | `role="region"`                  | Tab → bouton Copier. Enter → copier.                      | "Prompt [titre]. Appuyez sur Entrée pour copier." |
| **InputQualityMeter** | `role="progressbar"`             | Pas d'interaction directe.                                | `aria-valuenow` + label textuel.                  |
| **InlineComment**     | `role="complementary"`           | Tab → zone commentaire. Escape → fermer.                  | "Commentaires sur [section]. [N] commentaires."   |

### Testing Strategy

#### Tests responsive

| Outil                 | Type                                                    | Quand                                  |
| --------------------- | ------------------------------------------------------- | -------------------------------------- |
| **Chrome DevTools**   | Simulation responsive                                   | Dev continu — chaque composant         |
| **BrowserStack**      | Tests navigateurs réels (Chrome, Firefox, Safari, Edge) | Avant chaque release                   |
| **Devices physiques** | iPhone 14/15, iPad Air, Samsung Galaxy                  | Tests manuels pré-release              |
| **Playwright**        | Tests E2E multi-viewport                                | CI/CD — viewports 375px, 768px, 1280px |

#### Tests accessibilité

| Outil                              | Type                               | Quand                                  |
| ---------------------------------- | ---------------------------------- | -------------------------------------- |
| **axe-core** (via @axe-core/react) | Audit automatisé en dev            | Dev continu — intégré au dev server    |
| **eslint-plugin-jsx-a11y**         | Lint statique des composants React | CI/CD — chaque PR                      |
| **Lighthouse**                     | Audit Performance + Accessibilité  | CI/CD — score minimum 90               |
| **VoiceOver (macOS/iOS)**          | Test screen reader réel            | Avant chaque release                   |
| **NVDA (Windows)**                 | Test screen reader Windows         | Avant chaque release majeure           |
| **Tab navigation manuelle**        | Vérification de l'ordre de focus   | Dev continu — chaque nouveau composant |

#### Checklist pré-release

- [ ] Tous les composants passent axe-core sans erreur
- [ ] Navigation clavier complète (Tab, Enter, Escape, Flèches)
- [ ] VoiceOver lit correctement les sections générées
- [ ] Streaming IA annoncé proprement (pas de spam screen reader)
- [ ] Tous les textes respectent le contraste 4.5:1
- [ ] Cibles tactiles 44px minimum sur mobile
- [ ] `prefers-reduced-motion` respecté (pas d'animation obligatoire)
- [ ] Viewports 375px, 768px, 1280px testés
- [ ] Lighthouse Accessibility score > 90

### Implementation Guidelines

#### Responsive — Pour les développeurs

```
/* Mobile-first avec Tailwind */

/* Base : mobile */
<div className="p-4 text-sm">

/* Tablet */
<div className="p-4 md:p-6 text-sm md:text-base">

/* Desktop */
<div className="p-4 md:p-6 lg:p-8 text-sm md:text-base lg:text-lg">
```

**Règles impératives :**

1. **Jamais de `px` pour les tailles de texte** — Utiliser les tokens Tailwind (`text-sm`, `text-base`, etc.) qui utilisent `rem`
2. **Images responsive** — `next/image` avec `fill` ou `sizes` prop. Pas de dimensions fixes.
3. **Touch targets** — `min-h-[44px] min-w-[44px]` sur tous les éléments interactifs mobile
4. **Container queries** — Utiliser `@container` de Tailwind pour les composants réutilisables qui doivent s'adapter à leur conteneur (pas au viewport)
5. **No horizontal scroll** — Tester systématiquement sur 375px. Tout débordement horizontal est un bug.

#### Accessibilité — Pour les développeurs

**Structure HTML :**

```html
<header role="banner">...</header>
<nav role="navigation" aria-label="Sidebar">...</nav>
<main role="main">
  <article role="article" aria-label="Section Vision">...</article>
</main>
<aside role="complementary">...</aside>
```

**Règles impératives :**

1. **Pas de `div` cliquable** — Utiliser `<button>` pour les actions, `<a>` pour la navigation. Jamais `onClick` sur un `div`.
2. **`aria-label` sur tous les boutons icônes** — `<Button aria-label="Regénérer la section Vision"><RefreshIcon /></Button>`
3. **Focus management** — Après ouverture d'un modal : focus sur le premier élément. Après fermeture : focus retourne à l'élément déclencheur.
4. **Skip link** — Premier élément focusable de la page : `<a href="#main" className="sr-only focus:not-sr-only">Aller au contenu</a>`
5. **Live regions** — `aria-live="polite"` pour le streaming. `aria-live="assertive"` uniquement pour les erreurs critiques.
6. **Color is not the only indicator** — Les badges de statut ont une icône + un texte en plus de la couleur (✓ Complete, ⏳ En cours, ○ En attente)
