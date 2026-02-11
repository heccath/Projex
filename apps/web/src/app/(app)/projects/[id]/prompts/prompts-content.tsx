'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth, useSession } from '@repo/auth';
import { Button, useToast } from '@repo/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

interface PromptData {
  id: string;
  title: string;
  content: string;
  type: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

interface ProjectData {
  id: string;
  name: string;
  status: string;
  sections: Array<{ id: string }>;
}

type GenerationState = 'idle' | 'generating' | 'done' | 'error';

export function PromptsContent() {
  const params = useParams();
  const id = params.id as string;
  const { user } = useAuth();
  const { getToken, isLoading: sessionLoading } = useSession();
  const { toast } = useToast();
  const userRole = (user?.metadata?.role as string) ?? 'PM';
  const canEdit = userRole !== 'REVIEWER';

  const [project, setProject] = useState<ProjectData | null>(null);
  const [prompts, setPrompts] = useState<PromptData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generationState, setGenerationState] = useState<GenerationState>('idle');
  const [_streamedContent, setStreamedContent] = useState('');

  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [saving, setSaving] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  // Regeneration state
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const [regenContent, setRegenContent] = useState('');

  // Clipboard feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Full regen confirm
  const [showFullRegenConfirm, setShowFullRegenConfirm] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Fetch project + prompts
  const fetchData = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    try {
      const [projRes, promptsRes] = await Promise.all([
        fetch(`${API_URL}/projects/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/projects/${id}/prompts`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const projData = await projRes.json().catch(() => ({}));
      if (!projRes.ok) {
        throw new Error((projData as { message?: string }).message ?? 'Projet non trouvé');
      }
      setProject(projData as ProjectData);

      if (promptsRes.ok) {
        const promptsData = await promptsRes.json().catch(() => []);
        setPrompts(promptsData as PromptData[]);
        if ((promptsData as PromptData[]).length > 0) {
          setGenerationState('done');
        }
      }
    } catch (err) {
      setError((err as { message?: string }).message ?? 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [getToken, id]);

  useEffect(() => {
    if (!sessionLoading) {
      void fetchData();
    }
  }, [sessionLoading, fetchData]);

  // Generate prompts via SSE
  const handleGenerate = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setGenerationState('generating');
    setStreamedContent('');
    abortControllerRef.current = new AbortController();

    try {
      const res = await fetch(`${API_URL}/projects/${id}/prompts/generate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        signal: abortControllerRef.current.signal,
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(
          (data as { message?: string }).message ?? 'Erreur de génération des prompts'
        );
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
            const event = JSON.parse(jsonStr) as {
              type: string;
              content?: string;
              message?: string;
            };
            if (event.type === 'chunk' && event.content) {
              setStreamedContent(prev => prev + event.content);
            } else if (event.type === 'done') {
              setGenerationState('done');
              toast('Prompts générés avec succès', {
                type: 'success',
                duration: 3000,
              });
              // Refetch to get saved prompts with IDs
              const t = getToken();
              if (t) {
                const r = await fetch(`${API_URL}/projects/${id}/prompts`, {
                  headers: { Authorization: `Bearer ${t}` },
                });
                if (r.ok) {
                  setPrompts((await r.json()) as PromptData[]);
                }
              }
            } else if (event.type === 'error') {
              setGenerationState('error');
              toast(event.message ?? 'Erreur', {
                type: 'error',
                duration: 5000,
              });
            }
          } catch {
            // Skip malformed JSON
          }
        }
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setGenerationState('error');
      toast((err as { message?: string }).message ?? 'Erreur de génération des prompts', {
        type: 'error',
        duration: 5000,
      });
    }
  }, [getToken, id, toast]);

  // Copy single prompt
  const copyPrompt = async (prompt: PromptData) => {
    try {
      await navigator.clipboard.writeText(prompt.content);
      setCopiedId(prompt.id);
      toast('Prompt copié !', { type: 'success', duration: 3000 });
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast('Erreur de copie', { type: 'error', duration: 3000 });
    }
  };

  // Copy all prompts
  const copyAllPrompts = async () => {
    try {
      const text = prompts.map(p => `## ${p.title}\n\n${p.content}`).join('\n\n---\n\n');
      await navigator.clipboard.writeText(text);
      toast('Tous les prompts copiés !', { type: 'success', duration: 3000 });
    } catch {
      toast('Erreur de copie', { type: 'error', duration: 3000 });
    }
  };

  // Save prompt (autosave)
  const savePrompt = useCallback(
    async (promptId: string, data: { title?: string; content?: string }) => {
      const token = getToken();
      if (!token) return;

      setSaving(promptId);

      try {
        const res = await fetch(`${API_URL}/projects/${id}/prompts/${promptId}`, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });

        const resData = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error((resData as { message?: string }).message ?? 'Erreur');
        }

        setPrompts(prev =>
          prev.map(p =>
            p.id === promptId ? { ...p, ...data, updatedAt: (resData as PromptData).updatedAt } : p
          )
        );

        setSavedId(promptId);
        setTimeout(() => setSavedId(null), 2000);
      } catch (err) {
        toast((err as { message?: string }).message ?? 'Erreur de sauvegarde', {
          type: 'error',
          duration: 5000,
        });
      } finally {
        setSaving(null);
      }
    },
    [getToken, id, toast]
  );

  // Handle edit change with debounce
  const handleEditChange = useCallback(
    (promptId: string, field: 'title' | 'content', value: string) => {
      if (field === 'title') setEditTitle(value);
      else setEditContent(value);

      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        void savePrompt(promptId, {
          [field]: value,
        });
      }, 1000);
    },
    [savePrompt]
  );

  const startEditing = (prompt: PromptData) => {
    if (editingId && editingId !== prompt.id) {
      stopEditing();
    }
    setEditingId(prompt.id);
    setEditTitle(prompt.title);
    setEditContent(prompt.content);
    setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const stopEditing = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (editingId) {
      const prompt = prompts.find(p => p.id === editingId);
      if (prompt) {
        const changes: { title?: string; content?: string } = {};
        if (editTitle !== prompt.title) changes.title = editTitle;
        if (editContent !== prompt.content) changes.content = editContent;
        if (Object.keys(changes).length > 0) {
          void savePrompt(editingId, changes);
        }
      }
    }

    setEditingId(null);
    setEditTitle('');
    setEditContent('');
  };

  // Regenerate single prompt
  const regeneratePrompt = useCallback(
    async (promptId: string) => {
      const token = getToken();
      if (!token) return;

      const prompt = prompts.find(p => p.id === promptId);
      if (!prompt) return;

      if (editingId) stopEditing();

      const oldContent = prompt.content;
      setRegeneratingId(promptId);
      setRegenContent('');

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const res = await fetch(`${API_URL}/projects/${id}/prompts/${promptId}/regenerate`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => ({}));
          throw new Error((data as { message?: string }).message ?? 'Erreur');
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = '';
        let accumulated = '';

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;

          buf += decoder.decode(value, { stream: true });
          const lines = buf.split('\n');
          buf = lines.pop() ?? '';

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const jsonStr = line.slice(6).trim();
            if (!jsonStr) continue;

            try {
              const event = JSON.parse(jsonStr) as {
                type: string;
                content?: string;
                message?: string;
              };
              if (event.type === 'chunk' && event.content) {
                accumulated += event.content;
                setRegenContent(accumulated);
              } else if (event.type === 'done') {
                const final = accumulated;
                setPrompts(prev =>
                  prev.map(p => (p.id === promptId ? { ...p, content: final } : p))
                );
                setRegeneratingId(null);
                setRegenContent('');

                toast('Prompt regénéré', {
                  type: 'success',
                  duration: 5000,
                  action: {
                    label: 'Annuler',
                    onClick: () =>
                      void (async () => {
                        const t = getToken();
                        if (!t) return;
                        try {
                          await fetch(`${API_URL}/projects/${id}/prompts/${promptId}`, {
                            method: 'PATCH',
                            headers: {
                              Authorization: `Bearer ${t}`,
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({ content: oldContent }),
                          });
                          setPrompts(prev =>
                            prev.map(p => (p.id === promptId ? { ...p, content: oldContent } : p))
                          );
                          toast('Prompt restauré', {
                            type: 'success',
                            duration: 3000,
                          });
                        } catch {
                          toast('Erreur lors de la restauration', {
                            type: 'error',
                            duration: 5000,
                          });
                        }
                      })(),
                  },
                });
              } else if (event.type === 'error') {
                toast(event.message ?? 'Erreur', {
                  type: 'error',
                  duration: 5000,
                });
                setRegeneratingId(null);
                setRegenContent('');
              }
            } catch {
              // Skip
            }
          }
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          toast((err as { message?: string }).message ?? 'Erreur', {
            type: 'error',
            duration: 5000,
          });
        }
        setRegeneratingId(null);
        setRegenContent('');
      }
    },
    [getToken, id, prompts, editingId, toast]
  );

  // Full regeneration
  const handleFullRegen = () => {
    setShowFullRegenConfirm(false);
    void handleGenerate();
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  if (sessionLoading || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-8">
        <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error ?? 'Projet non trouvé'}
        </div>
      </div>
    );
  }

  // No documentation generated yet
  const hasSections = project.sections && project.sections.length > 0;

  if (!hasSections) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-8">
        <nav className="mb-6 flex items-center gap-1 text-sm text-slate-500">
          <Link href="/dashboard" className="transition-colors hover:text-slate-700">
            Dashboard
          </Link>
          <span className="text-slate-300">/</span>
          <Link href={`/projects/${id}`} className="transition-colors hover:text-slate-700">
            {project.name}
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-700">Prompts</span>
        </nav>
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
          <p className="mb-4 text-slate-500">
            Générez d&apos;abord la documentation de votre projet.
          </p>
          <Link href={`/projects/${id}/generate`}>
            <Button>Aller à la génération</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isGenerating = generationState === 'generating';
  const hasPrompts = prompts.length > 0;

  return (
    <div className="animate-fade-in mx-auto max-w-5xl px-4 py-8 md:px-6">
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
        <span className="text-slate-700">Prompts</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Prompts IA</h1>
        <div className="flex gap-2">
          {hasPrompts && (
            <>
              <Button variant="outline" size="sm" onClick={copyAllPrompts}>
                Copier tout
              </Button>
              {canEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFullRegenConfirm(true)}
                  disabled={isGenerating}
                >
                  Regénérer tout
                </Button>
              )}
            </>
          )}
          {!hasPrompts && canEdit && (
            <Button onClick={handleGenerate} disabled={isGenerating}>
              {isGenerating ? 'Génération en cours...' : 'Générer les prompts'}
            </Button>
          )}
        </div>
      </div>

      {/* Generating spinner */}
      {isGenerating && !hasPrompts && (
        <div className="flex items-center gap-3 rounded-lg border border-indigo-100 bg-indigo-50/50 p-6">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <div>
            <p className="text-sm font-medium text-indigo-700">
              Génération des prompts en cours...
            </p>
            <p className="mt-1 text-xs text-indigo-500">Basé sur la documentation du projet</p>
          </div>
        </div>
      )}

      {/* Prompts grid */}
      {hasPrompts && (
        <div className="space-y-4">
          {prompts.map(prompt => {
            const isEditing = editingId === prompt.id;
            const isSaving = saving === prompt.id;
            const isSaved = savedId === prompt.id;
            const isCopied = copiedId === prompt.id;
            const isRegen = regeneratingId === prompt.id;

            return (
              <article
                key={prompt.id}
                className="group overflow-hidden rounded-lg border border-slate-800 bg-slate-900"
                tabIndex={0}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !isEditing) {
                    e.preventDefault();
                    void copyPrompt(prompt);
                  }
                }}
              >
                {/* PromptBlock header */}
                <div className="flex items-center justify-between border-b border-slate-700 px-4 py-2.5">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={e => handleEditChange(prompt.id, 'title', e.target.value)}
                      className="flex-1 bg-transparent text-sm font-medium text-slate-200 outline-none"
                    />
                  ) : (
                    <h3 className="text-sm font-medium text-slate-200">{prompt.title}</h3>
                  )}
                  <div className="flex items-center gap-1.5">
                    {isSaving && <span className="text-xs text-slate-500">Sauvegarde...</span>}
                    {isSaved && !isSaving && (
                      <span className="text-xs text-emerald-400">Sauvegardé</span>
                    )}
                    {canEdit && !isRegen && !isEditing && (
                      <button
                        onClick={() => regeneratePrompt(prompt.id)}
                        disabled={regeneratingId !== null}
                        className="rounded p-1 text-slate-500 opacity-0 transition-all group-hover:opacity-100 hover:bg-slate-800 hover:text-slate-300 disabled:cursor-not-allowed disabled:opacity-30"
                        title="Regénérer"
                      >
                        <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor">
                          <path d="M13.65 2.35A8 8 0 1 0 16 8h-2a6 6 0 1 1-1.76-4.24L10 6h6V0l-2.35 2.35z" />
                        </svg>
                      </button>
                    )}
                    {isEditing ? (
                      <button
                        onClick={stopEditing}
                        className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
                      >
                        <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor">
                          <path d="M12.207 4.793a1 1 0 0 1 0 1.414l-4.5 4.5a1 1 0 0 1-1.414 0l-2-2a1 1 0 0 1 1.414-1.414L7 8.586l3.793-3.793a1 1 0 0 1 1.414 0z" />
                        </svg>
                      </button>
                    ) : (
                      <>
                        {canEdit && (
                          <button
                            onClick={() => startEditing(prompt)}
                            className="rounded p-1 text-slate-500 opacity-0 transition-all group-hover:opacity-100 hover:bg-slate-800 hover:text-slate-300"
                            title="Modifier"
                          >
                            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor">
                              <path d="M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.61zm1.414 1.06a.25.25 0 0 0-.354 0L3.89 10.67a.25.25 0 0 0-.064.108l-.558 1.953 1.953-.558a.25.25 0 0 0 .108-.064l8.183-8.183a.25.25 0 0 0 0-.354l-1.086-1.086z" />
                            </svg>
                          </button>
                        )}
                        <button
                          onClick={() => copyPrompt(prompt)}
                          className="rounded p-1 text-slate-500 transition-colors hover:bg-slate-800 hover:text-slate-300"
                          title="Copier"
                        >
                          {isCopied ? (
                            <svg
                              className="h-3.5 w-3.5 text-emerald-400"
                              viewBox="0 0 16 16"
                              fill="currentColor"
                            >
                              <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0z" />
                            </svg>
                          ) : (
                            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor">
                              <path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25v-7.5z" />
                              <path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25v-7.5zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25h-7.5z" />
                            </svg>
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* PromptBlock content */}
                <div className="p-4">
                  {isRegen ? (
                    <div className="font-mono text-sm leading-relaxed text-slate-300">
                      <pre className="whitespace-pre-wrap">
                        {regenContent || 'Regénération en cours...'}
                      </pre>
                      <span className="inline-block animate-pulse text-indigo-400">▊</span>
                    </div>
                  ) : isEditing ? (
                    <textarea
                      ref={textareaRef}
                      value={editContent}
                      onChange={e => handleEditChange(prompt.id, 'content', e.target.value)}
                      className="w-full resize-y bg-slate-800/50 font-mono text-sm leading-relaxed text-slate-300 outline-none"
                      rows={Math.max(6, editContent.split('\n').length + 1)}
                      onKeyDown={e => {
                        if (e.key === 'Escape') stopEditing();
                      }}
                    />
                  ) : (
                    <pre className="font-mono text-sm leading-relaxed whitespace-pre-wrap text-slate-300">
                      {prompt.content}
                    </pre>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Empty state — no prompts but has docs */}
      {!hasPrompts && !isGenerating && (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
          <p className="mb-4 text-slate-500">Aucun prompt généré pour ce projet.</p>
          {canEdit && <Button onClick={handleGenerate}>Générer les prompts</Button>}
        </div>
      )}

      {/* Full regeneration confirm dialog */}
      {showFullRegenConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">Regénérer tous les prompts ?</h3>
            <p className="mt-2 text-sm text-slate-500">
              Toutes vos modifications manuelles seront remplacées.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowFullRegenConfirm(false)}
                className="rounded-lg px-4 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100"
              >
                Annuler
              </button>
              <button
                onClick={handleFullRegen}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
              >
                Continuer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
