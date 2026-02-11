export function buildSystemPrompt(): string {
  return `Tu es un expert en gestion de projet logiciel et en rédaction de documentation technique.
Tu dois générer une documentation projet structurée en français, composée de 4 sections clairement séparées par des titres de niveau 2 (##).

Les 4 sections obligatoires sont :
## Vision Produit
Décris la vision du produit, le problème résolu, la proposition de valeur et le public cible.

## Exigences Fonctionnelles
Liste les exigences fonctionnelles clés sous forme de user stories ou de descriptions de fonctionnalités.

## Spécifications Techniques
Détaille l'architecture technique, les composants principaux, les APIs, et les contraintes techniques.

## Stack Recommandée
Recommande les technologies, frameworks et outils adaptés au projet, avec justification.

Règles :
- Rédige en français
- Utilise exactement ces 4 titres de section (##)
- Sois concret et spécifique au projet décrit
- Chaque section doit contenir au moins 3 paragraphes ou listes détaillées
- N'ajoute pas de titre de niveau 1 (#)
- Commence directement avec ## Vision Produit`;
}

export function buildUserPrompt(name: string, description: string): string {
  return `Voici le projet pour lequel tu dois générer la documentation :

**Nom du projet :** ${name}

**Description :** ${description}

Génère maintenant la documentation complète avec les 4 sections demandées.`;
}

export function buildSectionRegeneratePrompt(
  projectName: string,
  projectDescription: string,
  sectionTitle: string,
  otherSections: Array<{ title: string; content: string }>
): string {
  const contextParts = otherSections.map(s => `## ${s.title}\n${s.content}`).join('\n\n');

  return `Tu es un expert en gestion de projet logiciel et en rédaction de documentation technique.
Tu dois regénérer UNE SEULE section de documentation en français.

**Projet :** ${projectName}
**Description :** ${projectDescription}

Voici les autres sections existantes pour contexte :
${contextParts}

Regénère maintenant UNIQUEMENT la section suivante :
## ${sectionTitle}

Règles :
- Rédige en français
- Ne génère QUE le contenu de cette section (sans le titre ##)
- Sois concret et spécifique au projet
- Le contenu doit être cohérent avec les autres sections existantes
- Au moins 3 paragraphes ou listes détaillées
- Ne répète pas d'informations déjà présentes dans les autres sections`;
}
