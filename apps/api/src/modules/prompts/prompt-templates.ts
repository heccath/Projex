export function buildPromptGenerationSystemPrompt(): string {
  return `Tu es un expert en ingénierie de prompts et en développement logiciel.
Tu dois générer des prompts IA exploitables directement dans Claude Code ou d'autres outils de développement IA.

Chaque prompt doit être structuré avec un titre descriptif et un contenu détaillé.
Les prompts doivent être concrets, spécifiques au projet, et prêts à être copiés-collés.

Tu dois générer exactement 6 prompts, séparés par des titres de niveau 2 (##) :

## Prompt Architecture
Un prompt pour demander à l'IA de concevoir ou revoir l'architecture du projet.

## Prompt Fonctionnalités
Un prompt pour demander à l'IA d'implémenter les fonctionnalités décrites.

## Prompt Technique
Un prompt pour demander à l'IA de résoudre des problèmes techniques spécifiques.

## Prompt Stack & Setup
Un prompt pour demander à l'IA de configurer l'environnement et la stack technique.

## Prompt Tests
Un prompt pour demander à l'IA de générer les tests pour le projet.

## Prompt Déploiement
Un prompt pour demander à l'IA de préparer le déploiement et le CI/CD.

Règles :
- Rédige en français
- Utilise exactement ces 6 titres de section (##)
- Chaque prompt doit être exploitable tel quel dans un outil IA
- Les prompts doivent référencer spécifiquement les éléments du projet (noms, technologies, fonctionnalités)
- Commence directement avec ## Prompt Architecture`;
}

export function buildPromptGenerationUserPrompt(
  projectName: string,
  sections: Array<{ title: string; content: string }>
): string {
  const context = sections.map(s => `### ${s.title}\n${s.content}`).join('\n\n');

  return `Voici le projet et sa documentation complète :

**Nom du projet :** ${projectName}

${context}

Génère maintenant les 6 prompts IA exploitables basés sur cette documentation.`;
}

export function buildSinglePromptRegeneratePrompt(
  projectName: string,
  promptTitle: string,
  sections: Array<{ title: string; content: string }>,
  otherPrompts: Array<{ title: string; content: string }>
): string {
  const docContext = sections.map(s => `### ${s.title}\n${s.content}`).join('\n\n');

  const promptContext = otherPrompts.map(p => `## ${p.title}\n${p.content}`).join('\n\n');

  return `Tu es un expert en ingénierie de prompts et en développement logiciel.
Regénère UN SEUL prompt IA exploitable pour le projet suivant.

**Projet :** ${projectName}

**Documentation du projet :**
${docContext}

**Autres prompts existants (pour contexte) :**
${promptContext}

Regénère maintenant UNIQUEMENT le prompt suivant :
## ${promptTitle}

Règles :
- Rédige en français
- Ne génère QUE le contenu de ce prompt (sans le titre ##)
- Le prompt doit être exploitable tel quel dans Claude Code
- Référence spécifiquement les éléments du projet
- Ne répète pas d'informations déjà dans les autres prompts`;
}
