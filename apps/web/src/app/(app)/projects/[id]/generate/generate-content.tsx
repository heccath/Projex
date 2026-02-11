'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useSession } from '@repo/auth';
import { GENERATION } from '@repo/constants';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Textarea,
  useToast,
} from '@repo/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

const GUIDED_QUESTIONS = [
  'Décrivez le problème que votre projet résout.',
  'Qui sont les utilisateurs cibles ?',
  'Quelles sont les fonctionnalités principales ?',
  'Y a-t-il des contraintes techniques ou technologiques ?',
  'Quel est le périmètre du MVP (version minimale) ?',
  'Avez-vous des préférences pour la stack technique ?',
] as const;

interface DocumentSectionData {
  id: string;
  type: string;
  title: string;
  content: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

interface ProjectData {
  id: string;
  name: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: { id: string; name: string | null; email: string };
  sections: DocumentSectionData[];
}

type GenerationState = 'idle' | 'generating' | 'done' | 'error';
type InputMode = 'libre' | 'guide';

function SpinnerIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle cx="12" cy="12" r="10" opacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" opacity="0.75" />
    </svg>
  );
}

function consolidateAnswers(answers: string[]): string {
  const labels = [
    'Problème résolu',
    'Utilisateurs cibles',
    'Fonctionnalités principales',
    'Contraintes techniques',
    'Périmètre MVP',
    'Préférences stack',
  ];
  return answers
    .map((a, i) => (a.trim() ? `**${labels[i]} :** ${a.trim()}` : ''))
    .filter(Boolean)
    .join('\n\n');
}

export function GenerateContent() {
  const params = useParams();
  const id = params.id as string;
  const { getToken, isLoading: sessionLoading } = useSession();
  const { toast } = useToast();

  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generationState, setGenerationState] = useState<GenerationState>('idle');
  const [streamedContent, setStreamedContent] = useState('');
  const [completedSections, setCompletedSections] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'input' | 'output'>('input');

  // Guided mode state
  const [inputMode, setInputMode] = useState<InputMode>('libre');
  const [guidedAnswers, setGuidedAnswers] = useState<string[]>(() =>
    new Array(GUIDED_QUESTIONS.length).fill('')
  );
  const [guidedStep, setGuidedStep] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [guidedComplete, setGuidedComplete] = useState(false);

  const outputRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Fetch project data
  const fetchProject = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/projects/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error((data as { message?: string }).message ?? 'Projet non trouvé');
      }

      const projectData = data as ProjectData;
      setProject(projectData);

      if (projectData.sections && projectData.sections.length > 0) {
        const reconstructed = projectData.sections
          .map(s => `## ${s.title}\n${s.content}`)
          .join('\n\n');
        setStreamedContent(reconstructed);
        setCompletedSections(projectData.sections.map(s => s.type));
        setGenerationState('done');
      }
    } catch (err) {
      setError((err as { message?: string }).message ?? 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [getToken, id]);

  useEffect(() => {
    if (!sessionLoading) {
      void fetchProject();
    }
  }, [sessionLoading, fetchProject]);

  // SSE streaming handler
  const handleGenerate = useCallback(
    async (context?: string) => {
      const token = getToken();
      if (!token || !project) return;

      setGenerationState('generating');
      setStreamedContent('');
      setCompletedSections([]);
      setActiveTab('output');

      abortControllerRef.current = new AbortController();

      try {
        const fetchOptions: RequestInit = {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          signal: abortControllerRef.current.signal,
          body: JSON.stringify(context ? { context } : {}),
        };

        const res = await fetch(`${API_URL}/projects/${project.id}/generate`, fetchOptions);

        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => ({}));
          throw new Error((data as { message?: string }).message ?? 'Erreur de génération');
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const jsonStr = line.slice(6).trim();
            if (!jsonStr) continue;

            try {
              const event = JSON.parse(jsonStr);
              if (event.type === 'chunk') {
                setStreamedContent(prev => prev + event.content);
              } else if (event.type === 'done') {
                setGenerationState('done');
                setProject(prev => (prev ? { ...prev, status: 'IN_PROGRESS' } : prev));
                toast('Documentation générée avec succès', {
                  type: 'success',
                  duration: 3000,
                });
              } else if (event.type === 'error') {
                setGenerationState('error');
                toast(event.message, { type: 'error', duration: 5000 });
              }
            } catch {
              // Skip malformed JSON
            }
          }
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setGenerationState('error');
        toast((err as { message?: string }).message ?? 'Erreur de génération', {
          type: 'error',
          duration: 5000,
        });
      }
    },
    [getToken, project, toast]
  );

  // Detect completed sections
  useEffect(() => {
    const detected: string[] = [];
    for (const section of GENERATION.SECTIONS) {
      if (streamedContent.toLowerCase().includes(`## ${section.title.toLowerCase()}`)) {
        detected.push(section.type);
      }
    }
    setCompletedSections(detected);
  }, [streamedContent]);

  // Auto-scroll output
  useEffect(() => {
    if (generationState === 'generating' && outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [streamedContent, generationState]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [guidedStep, guidedComplete]);

  // Cleanup
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  // Guided mode handlers
  const handleSendAnswer = () => {
    if (!currentAnswer.trim()) return;

    const newAnswers = [...guidedAnswers];
    newAnswers[guidedStep] = currentAnswer.trim();
    setGuidedAnswers(newAnswers);
    setCurrentAnswer('');

    if (guidedStep < GUIDED_QUESTIONS.length - 1) {
      setGuidedStep(guidedStep + 1);
    } else {
      setGuidedComplete(true);
    }
  };

  const handleEditAnswer = (index: number) => {
    setGuidedComplete(false);
    setGuidedStep(index);
    setCurrentAnswer(guidedAnswers[index]);
  };

  const handleGenerateFromGuided = () => {
    const context = consolidateAnswers(guidedAnswers);
    void handleGenerate(context);
  };

  const handleSwitchMode = (mode: InputMode) => {
    setInputMode(mode);
  };

  // Loading state
  if (sessionLoading || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  // Error state
  if (error || !project) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-8">
        <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error ?? 'Projet non trouvé'}
        </div>
      </div>
    );
  }

  const isGenerating = generationState === 'generating';
  const isDone = generationState === 'done';

  return (
    <div className="animate-fade-in mx-auto max-w-6xl px-4 py-8 md:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1 text-sm text-slate-500">
        <Link href="/dashboard" className="transition-colors hover:text-slate-700">
          Dashboard
        </Link>
        <span className="text-slate-300">/</span>
        <Link href={`/projects/${id}`} className="transition-colors hover:text-slate-700">
          {project.name}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">Génération</span>
      </nav>

      {/* Responsive tabs (visible below lg) */}
      <div className="mb-4 flex gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setActiveTab('input')}
          className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'input'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Projet
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('output')}
          className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'output'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Documentation
          {isGenerating && <SpinnerIcon className="ml-1.5 inline h-3.5 w-3.5 animate-spin" />}
        </button>
      </div>

      {/* Split view */}
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Left panel — 40% */}
        <div className={`w-full lg:w-2/5 ${activeTab !== 'input' ? 'hidden lg:block' : ''}`}>
          {/* Mode toggle */}
          <div className="mb-4 flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => handleSwitchMode('libre')}
              className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                inputMode === 'libre'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Mode libre
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('guide')}
              className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                inputMode === 'guide'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Mode guidé
            </button>
          </div>

          {inputMode === 'libre' ? (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>{project.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm whitespace-pre-wrap text-slate-600">
                    {project.description}
                  </p>
                </CardContent>
              </Card>

              <div className="mt-4">
                <Button
                  onClick={() => handleGenerate()}
                  disabled={isGenerating}
                  className="w-full"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <SpinnerIcon className="mr-2 h-4 w-4 animate-spin" />
                      Génération en cours...
                    </>
                  ) : isDone ? (
                    'Regénérer la documentation'
                  ) : (
                    'Générer la documentation'
                  )}
                </Button>
              </div>
            </>
          ) : (
            /* Guided mode */
            <div className="flex flex-col">
              {/* Progress indicator */}
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  Étape {Math.min(guidedStep + 1, GUIDED_QUESTIONS.length)}/
                  {GUIDED_QUESTIONS.length}
                </span>
                <div className="flex gap-1">
                  {GUIDED_QUESTIONS.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 w-6 rounded-full transition-colors ${
                        i <= guidedStep && guidedAnswers[i] ? 'bg-indigo-600' : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Chat area */}
              <div className="max-h-[50vh] space-y-3 overflow-y-auto rounded-lg border border-slate-200 bg-white p-4">
                {GUIDED_QUESTIONS.map((question, i) => {
                  if (i > guidedStep && !guidedComplete) return null;
                  return (
                    <div key={i}>
                      {/* Question bubble */}
                      <div className="mb-2 flex justify-start">
                        <div className="max-w-[85%] rounded-lg rounded-tl-none bg-slate-100 px-3 py-2 text-sm text-slate-700">
                          {question}
                        </div>
                      </div>
                      {/* Answer bubble */}
                      {guidedAnswers[i] && (
                        <div className="mb-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleEditAnswer(i)}
                            className="max-w-[85%] rounded-lg rounded-tr-none bg-indigo-600 px-3 py-2 text-left text-sm text-white transition-opacity hover:opacity-90"
                            title="Cliquer pour modifier"
                          >
                            {guidedAnswers[i]}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Input or summary */}
              {guidedComplete ? (
                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border border-green-200 bg-green-50 p-3">
                    <p className="text-sm font-medium text-green-800">
                      Toutes les réponses ont été collectées.
                    </p>
                    <p className="mt-1 text-xs text-green-600">
                      Cliquez sur une réponse pour la modifier.
                    </p>
                  </div>
                  <Button
                    onClick={handleGenerateFromGuided}
                    disabled={isGenerating}
                    className="w-full"
                    size="lg"
                  >
                    {isGenerating ? (
                      <>
                        <SpinnerIcon className="mr-2 h-4 w-4 animate-spin" />
                        Génération en cours...
                      </>
                    ) : isDone ? (
                      'Regénérer à partir de ces réponses'
                    ) : (
                      'Générer à partir de ces réponses'
                    )}
                  </Button>
                </div>
              ) : (
                <form
                  className="mt-3 flex gap-2"
                  onSubmit={e => {
                    e.preventDefault();
                    handleSendAnswer();
                  }}
                >
                  <Textarea
                    value={currentAnswer}
                    onChange={e => setCurrentAnswer(e.target.value)}
                    placeholder="Votre réponse..."
                    rows={2}
                    className="flex-1"
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendAnswer();
                      }
                    }}
                  />
                  <Button
                    type="submit"
                    disabled={!currentAnswer.trim()}
                    size="sm"
                    className="self-end"
                  >
                    Envoyer
                  </Button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Right panel — 60% */}
        <div className={`w-full lg:w-3/5 ${activeTab !== 'output' ? 'hidden lg:block' : ''}`}>
          {/* Progress badges */}
          <div className="mb-4 flex flex-wrap gap-2">
            {GENERATION.SECTIONS.map(section => {
              const isComplete = completedSections.includes(section.type);
              return (
                <Badge
                  key={section.type}
                  variant={isComplete ? 'in_progress' : 'draft'}
                  className="text-xs"
                >
                  {isComplete ? '✓ ' : ''}
                  {section.title}
                </Badge>
              );
            })}
          </div>

          {/* Mini TOC */}
          {completedSections.length > 0 && (
            <nav className="mb-4 rounded-md border border-slate-200 bg-slate-50 p-3">
              <p className="mb-2 text-xs font-medium tracking-wide text-slate-400 uppercase">
                Sommaire
              </p>
              <ul className="space-y-1">
                {GENERATION.SECTIONS.filter(s => completedSections.includes(s.type)).map(
                  section => (
                    <li key={section.type}>
                      <a
                        href={`#section-${section.type}`}
                        className="text-sm text-indigo-600 transition-colors hover:text-indigo-800"
                      >
                        {section.title}
                      </a>
                    </li>
                  )
                )}
              </ul>
            </nav>
          )}

          {/* Streamed content */}
          <div
            ref={outputRef}
            className="max-h-[70vh] overflow-y-auto rounded-lg border border-slate-200 bg-white p-6"
          >
            {streamedContent ? (
              <div className="prose prose-slate max-w-none">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h2: ({ children, ...props }) => {
                      const text = String(children);
                      const matched = GENERATION.SECTIONS.find(s =>
                        text.toLowerCase().includes(s.title.toLowerCase())
                      );
                      return (
                        <h2
                          id={matched ? `section-${matched.type}` : undefined}
                          className="scroll-mt-4"
                          {...props}
                        >
                          {children}
                        </h2>
                      );
                    },
                  }}
                >
                  {streamedContent}
                </ReactMarkdown>
                {isGenerating && (
                  <span className="inline-block animate-pulse text-indigo-600">▊</span>
                )}
              </div>
            ) : (
              <div className="flex min-h-[200px] items-center justify-center text-sm text-slate-400">
                {isGenerating ? (
                  <div className="flex items-center gap-2">
                    <SpinnerIcon className="h-5 w-5 animate-spin text-indigo-600" />
                    <span>Démarrage de la génération...</span>
                  </div>
                ) : (
                  <p>
                    Cliquez sur &laquo;&nbsp;Générer la documentation&nbsp;&raquo; pour commencer.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
