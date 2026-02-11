'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useAuth, useSession } from '@repo/auth';
import { useToast } from '@repo/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

interface Section {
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
  sections: Section[];
}

export function DocsContent() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { getToken, isLoading: sessionLoading } = useSession();
  const { toast } = useToast();
  const userRole = (user?.metadata?.role as string) ?? 'PM';
  const canEdit = userRole !== 'REVIEWER';

  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Inline editing state
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [saving, setSaving] = useState<string | null>(null);
  const [savedSectionId, setSavedSectionId] = useState<string | null>(null);

  // Regeneration state
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const [regenContent, setRegenContent] = useState('');
  const [previousContent, setPreviousContent] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Full regeneration confirmation
  const [showFullRegenConfirm, setShowFullRegenConfirm] = useState(false);

  // Debounce timer ref
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Fetch project with sections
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

      setProject(data as ProjectData);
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

  // Auto-save section with debounce
  const saveSection = useCallback(
    async (sectionId: string, content: string) => {
      const token = getToken();
      if (!token) return;

      setSaving(sectionId);

      try {
        const res = await fetch(`${API_URL}/projects/${id}/sections/${sectionId}`, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ content }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error((data as { message?: string }).message ?? 'Erreur de sauvegarde');
        }

        setProject(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            sections: prev.sections.map(s =>
              s.id === sectionId ? { ...s, content, updatedAt: (data as Section).updatedAt } : s
            ),
          };
        });

        setSavedSectionId(sectionId);
        setTimeout(() => setSavedSectionId(null), 2000);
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

  // Handle content change with debounce
  const handleContentChange = useCallback(
    (sectionId: string, value: string) => {
      setEditContent(value);

      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      debounceRef.current = setTimeout(() => {
        void saveSection(sectionId, value);
      }, 1000);
    },
    [saveSection]
  );

  // Start editing a section
  const startEditing = useCallback((section: Section) => {
    setEditingSectionId(section.id);
    setEditContent(section.content);
  }, []);

  // Stop editing
  const stopEditing = useCallback(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (editingSectionId && editContent) {
      const section = project?.sections.find(s => s.id === editingSectionId);
      if (section && section.content !== editContent) {
        void saveSection(editingSectionId, editContent);
      }
    }

    setEditingSectionId(null);
    setEditContent('');
  }, [editingSectionId, editContent, project, saveSection]);

  // Regenerate a single section via SSE
  const regenerateSection = useCallback(
    async (sectionId: string) => {
      const token = getToken();
      if (!token || !project) return;

      const section = project.sections.find(s => s.id === sectionId);
      if (!section) return;

      // Close editing if open
      if (editingSectionId) {
        setEditingSectionId(null);
        setEditContent('');
      }

      // Store old content for undo
      setPreviousContent(section.content);
      setRegeneratingId(sectionId);
      setRegenContent('');

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const res = await fetch(`${API_URL}/projects/${id}/sections/${sectionId}/regenerate`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => ({}));
          throw new Error((data as { message?: string }).message ?? 'Erreur de regénération');
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';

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
                accumulated += event.content;
                setRegenContent(accumulated);
              } else if (event.type === 'done') {
                // Update local state with new content
                const finalContent = accumulated;
                setProject(prev => {
                  if (!prev) return prev;
                  return {
                    ...prev,
                    sections: prev.sections.map(s =>
                      s.id === sectionId ? { ...s, content: finalContent } : s
                    ),
                  };
                });

                setRegeneratingId(null);
                setRegenContent('');

                // Toast with undo
                const oldContent = section.content;
                toast('Section regénérée', {
                  type: 'success',
                  duration: 5000,
                  action: {
                    label: 'Annuler',
                    onClick: () =>
                      void (async () => {
                        // Restore old content
                        const t = getToken();
                        if (!t) return;
                        try {
                          await fetch(`${API_URL}/projects/${id}/sections/${sectionId}`, {
                            method: 'PATCH',
                            headers: {
                              Authorization: `Bearer ${t}`,
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({ content: oldContent }),
                          });
                          setProject(prev => {
                            if (!prev) return prev;
                            return {
                              ...prev,
                              sections: prev.sections.map(s =>
                                s.id === sectionId ? { ...s, content: oldContent } : s
                              ),
                            };
                          });
                          toast('Section restaurée', {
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
                toast(event.message ?? 'Erreur de regénération', {
                  type: 'error',
                  duration: 5000,
                });
                setRegeneratingId(null);
                setRegenContent('');
              }
            } catch {
              // Skip malformed JSON
            }
          }
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          toast((err as { message?: string }).message ?? 'Erreur de regénération', {
            type: 'error',
            duration: 5000,
          });
        }
        setRegeneratingId(null);
        setRegenContent('');
      } finally {
        abortControllerRef.current = null;
      }
    },
    [getToken, id, project, editingSectionId, toast]
  );

  // Cancel regeneration and restore old content
  const cancelRegeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    if (regeneratingId && previousContent !== null) {
      setProject(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          sections: prev.sections.map(s =>
            s.id === regeneratingId ? { ...s, content: previousContent } : s
          ),
        };
      });
    }

    setRegeneratingId(null);
    setRegenContent('');
    setPreviousContent(null);
    toast('Regénération annulée', { type: 'info', duration: 3000 });
  }, [regeneratingId, previousContent, toast]);

  // Handle full regeneration (redirect to generate page with confirmation)
  const handleFullRegenConfirm = useCallback(() => {
    setShowFullRegenConfirm(false);
    window.location.href = `/projects/${id}/generate`;
  }, [id]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [editContent]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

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

  // No sections state
  if (!project.sections || project.sections.length === 0) {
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
          <span className="text-slate-700">Documentation</span>
        </nav>

        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
          <p className="mb-4 text-slate-500">Aucune documentation générée pour ce projet.</p>
          <Link
            href={`/projects/${id}/generate`}
            className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            Générer la documentation
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in mx-auto max-w-7xl px-4 py-8 md:px-6">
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
        <span className="text-slate-700">Documentation</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">{project.name} — Documentation</h1>
        {canEdit && (
          <button
            onClick={() => setShowFullRegenConfirm(true)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition-colors hover:bg-slate-50"
          >
            Regénérer tout
          </button>
        )}
      </div>

      <div className="flex gap-8">
        {/* Sidebar TOC — desktop only */}
        <aside className="hidden w-56 shrink-0 lg:block">
          <nav className="sticky top-8">
            <h2 className="mb-3 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Sommaire
            </h2>
            <ul className="space-y-1">
              {project.sections.map(section => (
                <li key={section.id}>
                  <a
                    href={`#section-${section.type}`}
                    className="block rounded-md px-3 py-1.5 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Main document content */}
        <main className="max-w-3xl min-w-0 flex-1">
          {/* Mobile TOC */}
          <div className="mb-6 flex flex-wrap gap-2 lg:hidden">
            {project.sections.map(section => (
              <a
                key={section.id}
                href={`#section-${section.type}`}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 transition-colors hover:bg-slate-200"
              >
                {section.title}
              </a>
            ))}
          </div>

          {/* Sections */}
          <div className="space-y-8">
            {project.sections.map(section => {
              const isEditing = editingSectionId === section.id;
              const isSaving = saving === section.id;
              const isSaved = savedSectionId === section.id;
              const isRegenerating = regeneratingId === section.id;

              return (
                <article
                  key={section.id}
                  id={`section-${section.type}`}
                  className="group scroll-mt-8"
                >
                  {/* Section header */}
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900">{section.title}</h2>
                    <div className="flex items-center gap-2">
                      {isSaving && (
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <span className="h-3 w-3 animate-spin rounded-full border-2 border-slate-300 border-t-transparent" />
                          Sauvegarde...
                        </span>
                      )}
                      {isSaved && !isSaving && (
                        <span className="text-xs text-emerald-500">Sauvegardé</span>
                      )}
                      {canEdit && (
                        <>
                          {isRegenerating ? (
                            <button
                              onClick={cancelRegeneration}
                              className="rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-700 transition-colors hover:bg-amber-100"
                            >
                              Annuler et restaurer
                            </button>
                          ) : (
                            <>
                              {isEditing ? (
                                <button
                                  onClick={stopEditing}
                                  className="rounded-md px-2 py-1 text-xs text-slate-500 transition-colors hover:bg-slate-100"
                                >
                                  Fermer
                                </button>
                              ) : (
                                <>
                                  <button
                                    onClick={() => regenerateSection(section.id)}
                                    disabled={regeneratingId !== null}
                                    className="rounded-md px-2 py-1 text-xs text-slate-400 opacity-0 transition-all group-hover:opacity-100 hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-30"
                                    title="Regénérer cette section"
                                  >
                                    ↻
                                  </button>
                                  <button
                                    onClick={() => startEditing(section)}
                                    className="rounded-md px-2 py-1 text-xs text-slate-500 transition-colors hover:bg-slate-100"
                                  >
                                    Modifier
                                  </button>
                                </>
                              )}
                            </>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Section content */}
                  {isRegenerating ? (
                    <div className="rounded-lg border border-indigo-100 bg-indigo-50/30 p-4">
                      <div className="prose prose-slate max-w-none">
                        {regenContent ? (
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{regenContent}</ReactMarkdown>
                        ) : (
                          <p className="text-sm text-slate-400">Regénération en cours...</p>
                        )}
                        <span className="inline-block animate-pulse text-indigo-400">▊</span>
                      </div>
                    </div>
                  ) : isEditing ? (
                    <div className="rounded-lg border border-indigo-200 bg-white p-1">
                      <textarea
                        ref={textareaRef}
                        value={editContent}
                        onChange={e => handleContentChange(section.id, e.target.value)}
                        className="w-full resize-none rounded-md border-0 bg-transparent p-3 font-mono text-sm text-slate-800 focus:ring-0 focus:outline-none"
                        style={{ minHeight: '120px' }}
                      />
                      <div className="flex items-center justify-between border-t border-slate-100 px-3 py-2 text-xs text-slate-400">
                        <span>Markdown supporté</span>
                        <span>Sauvegarde auto après 1s</span>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={canEdit ? () => startEditing(section) : undefined}
                      className={`prose prose-slate max-w-none rounded-lg border border-transparent p-3 ${canEdit ? 'cursor-pointer transition-colors hover:border-slate-200 hover:bg-slate-50/50' : ''}`}
                    >
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {section.content || '*Aucun contenu*'}
                      </ReactMarkdown>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </main>
      </div>

      {/* Full regeneration confirmation dialog */}
      {showFullRegenConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">
              Regénérer toute la documentation ?
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Toutes vos modifications manuelles seront remplacées. Cette action est irréversible.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowFullRegenConfirm(false)}
                className="rounded-lg px-4 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100"
              >
                Annuler
              </button>
              <button
                onClick={handleFullRegenConfirm}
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
