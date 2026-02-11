'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth, useSession } from '@repo/auth';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  Textarea,
  useToast,
} from '@repo/ui';
import { formatRelativeDate } from '../../components/format-date';
import { STATUS_CONFIG } from '../../components/project-status';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

interface ProjectData {
  id: string;
  name: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: { id: string; name: string | null; email: string };
}

export function ProjectContent() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { user } = useAuth();
  const { getToken, isLoading: sessionLoading } = useSession();
  const { toast } = useToast();
  const userRole = (user?.metadata?.role as string) ?? 'PM';
  const canEdit = userRole !== 'REVIEWER';

  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Inline edit state — name
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Inline edit state — description
  const [editingDescription, setEditingDescription] = useState(false);
  const [descValue, setDescValue] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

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

  useEffect(() => {
    if (editingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [editingName]);

  const patchProject = useCallback(
    async (field: 'name' | 'description', value: string) => {
      const token = getToken();
      if (!token || !project) return;

      const previous = { ...project };
      // Optimistic update
      setProject(p => (p ? { ...p, [field]: value } : p));
      setSaving(true);

      try {
        const res = await fetch(`${API_URL}/projects/${id}`, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ [field]: value }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error((data as { message?: string }).message ?? 'Erreur de mise à jour');
        }

        setProject(data as ProjectData);
        toast('Projet mis à jour', { type: 'success', duration: 3000 });
      } catch (err) {
        // Revert
        setProject(previous);
        toast((err as { message?: string }).message ?? 'Erreur de mise à jour', {
          type: 'error',
          duration: 5000,
        });
      } finally {
        setSaving(false);
      }
    },
    [getToken, id, project, toast]
  );

  const startEditName = () => {
    if (!project) return;
    setNameValue(project.name);
    setEditingName(true);
  };

  const saveName = () => {
    const trimmed = nameValue.trim();
    if (!trimmed || !project || trimmed === project.name) {
      setEditingName(false);
      return;
    }
    setEditingName(false);
    void patchProject('name', trimmed);
  };

  const cancelEditName = () => {
    setEditingName(false);
  };

  const startEditDescription = () => {
    if (!project) return;
    setDescValue(project.description);
    setEditingDescription(true);
  };

  const saveDescription = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = descValue.trim();
    if (!trimmed || !project || trimmed === project.description) {
      setEditingDescription(false);
      return;
    }
    setEditingDescription(false);
    void patchProject('description', trimmed);
  };

  const cancelEditDescription = () => {
    setEditingDescription(false);
  };

  const handleDelete = async () => {
    const token = getToken();
    if (!token) return;

    setDeleting(true);
    try {
      const res = await fetch(`${API_URL}/projects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { message?: string }).message ?? 'Erreur de suppression');
      }

      setDeleteDialogOpen(false);
      router.push('/dashboard');

      toast('Projet supprimé', {
        type: 'success',
        duration: 5000,
        action: {
          label: 'Annuler',
          onClick: () => {
            const t = getToken();
            if (!t) return;
            void (async () => {
              try {
                await fetch(`${API_URL}/projects/${id}/restore`, {
                  method: 'PATCH',
                  headers: { Authorization: `Bearer ${t}` },
                });
                toast('Projet restauré', { type: 'success', duration: 3000 });
                router.push(`/projects/${id}`);
              } catch {
                toast('Erreur lors de la restauration', {
                  type: 'error',
                  duration: 5000,
                });
              }
            })();
          },
        },
      });
    } catch (err) {
      toast((err as { message?: string }).message ?? 'Erreur de suppression', {
        type: 'error',
        duration: 5000,
      });
    } finally {
      setDeleting(false);
    }
  };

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

  const statusConfig = STATUS_CONFIG[project.status] ?? STATUS_CONFIG['DRAFT'];

  return (
    <div className="animate-fade-in mx-auto max-w-4xl px-6 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1 text-sm text-slate-500">
        <Link href="/dashboard" className="transition-colors hover:text-slate-700">
          Dashboard
        </Link>
        <span className="text-slate-300">/</span>
        <span className="truncate text-slate-700">{project.name}</span>
      </nav>

      {/* Header: editable name + badge */}
      <div className="mb-8 flex items-start justify-between gap-3">
        {editingName && canEdit ? (
          <input
            ref={nameInputRef}
            type="text"
            value={nameValue}
            onChange={e => setNameValue(e.target.value)}
            onBlur={saveName}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                saveName();
              }
              if (e.key === 'Escape') {
                cancelEditName();
              }
            }}
            maxLength={100}
            className="-mx-1 w-full rounded px-1 text-2xl font-semibold text-slate-900 ring-2 ring-indigo-500 outline-none"
          />
        ) : (
          <h1
            onClick={canEdit ? startEditName : undefined}
            className={`-mx-1 rounded px-1 text-2xl font-semibold text-slate-900 ${canEdit ? 'cursor-pointer transition-colors hover:bg-slate-100' : ''}`}
            title={canEdit ? 'Cliquer pour modifier' : undefined}
          >
            {project.name}
          </h1>
        )}
        <Badge variant={statusConfig.variant} className="mt-1 shrink-0">
          {statusConfig.label}
        </Badge>
      </div>

      {/* Description card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Description</CardTitle>
          {!editingDescription && canEdit && (
            <Button variant="ghost" size="sm" onClick={startEditDescription}>
              Modifier
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {editingDescription ? (
            <form onSubmit={saveDescription}>
              <Textarea
                value={descValue}
                onChange={e => setDescValue(e.target.value)}
                rows={6}
                className="w-full"
              />
              <div className="mt-3 flex gap-2">
                <Button type="submit" size="sm" isLoading={saving}>
                  Enregistrer
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={cancelEditDescription}>
                  Annuler
                </Button>
              </div>
            </form>
          ) : (
            <p className="text-sm whitespace-pre-wrap text-slate-600">{project.description}</p>
          )}
        </CardContent>
      </Card>

      {/* Generate documentation + view links */}
      <div className="mt-6 flex gap-3">
        {canEdit && (
          <Link href={`/projects/${id}/generate`}>
            <Button>
              {project.status === 'DRAFT'
                ? 'Générer la documentation'
                : 'Regénérer la documentation'}
            </Button>
          </Link>
        )}
        {project.status !== 'DRAFT' && (
          <>
            <Link href={`/projects/${id}/docs`}>
              <Button variant="outline">Voir la documentation</Button>
            </Link>
            <Link href={`/projects/${id}/prompts`}>
              <Button variant="outline">Prompts IA</Button>
            </Link>
          </>
        )}
      </div>

      {/* Metadata + delete */}
      <div className="mt-6 flex items-center justify-between">
        <span className="text-xs text-slate-400">
          Créé par {project.createdBy?.name ?? project.createdBy?.email ?? '—'} ·{' '}
          {formatRelativeDate(project.createdAt)}
        </span>
        {canEdit && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDeleteDialogOpen(true)}
            className="text-red-500 hover:bg-red-50 hover:text-red-600"
          >
            Supprimer
          </Button>
        )}
      </div>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Supprimer &laquo;&nbsp;{project.name}&nbsp;&raquo; ?</DialogTitle>
        <DialogDescription>
          Cette action est irréversible. Toute la documentation et les prompts seront supprimés.
        </DialogDescription>
        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={() => setDeleteDialogOpen(false)}>
            Annuler
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => void handleDelete()}
            isLoading={deleting}
          >
            Supprimer
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
