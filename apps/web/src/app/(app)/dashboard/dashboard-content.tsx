'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useSession } from '@repo/auth';
import { Button, Skeleton, useToast } from '@repo/ui';
import { ProjectRow } from '../components/project-row';
import { ProjectsEmpty } from '../components/projects-empty';
import { ProjectsFilterEmpty } from '../components/projects-filter-empty';
import { ProjectsSkeleton } from '../components/projects-skeleton';
import { ProjectsToolbar } from '../components/projects-toolbar';
import { useProjectFilters, type SortField } from '../hooks/use-project-filters';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function ChevronUpIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="18 15 12 9 6 15" />
    </svg>
  );
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function ChevronUpDownIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="7 15 12 20 17 15" />
      <polyline points="17 9 12 4 7 9" />
    </svg>
  );
}

function SortIndicator({
  field,
  sortField,
  sortOrder,
}: {
  field: SortField;
  sortField: SortField;
  sortOrder: 'asc' | 'desc';
}) {
  if (field !== sortField) {
    return <ChevronUpDownIcon className="ml-1 h-3 w-3 text-slate-300" />;
  }
  return sortOrder === 'asc' ? (
    <ChevronUpIcon className="ml-1 h-3 w-3 text-slate-600" />
  ) : (
    <ChevronDownIcon className="ml-1 h-3 w-3 text-slate-600" />
  );
}

interface ProjectListItem {
  id: string;
  name: string;
  description: string;
  status: string;
  tenantId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy: { id: string; name: string | null; email: string };
}

interface ProjectsResponse {
  items: ProjectListItem[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export function DashboardContent() {
  const { user, isLoading: authLoading } = useAuth();
  const { getToken } = useSession();
  const router = useRouter();
  const { toast } = useToast();

  const [data, setData] = useState<ProjectsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userRole = (user?.metadata?.role as string) ?? 'PM';
  const isAdmin = userRole === 'ADMIN';
  const isReviewer = userRole === 'REVIEWER';

  const fetchProjects = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/projects?sortBy=updatedAt&sortOrder=desc&limit=100`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((json as { message?: string }).message ?? 'Erreur de chargement');
      }
      setData(json as ProjectsResponse);
    } catch (err) {
      setError((err as { message?: string }).message ?? 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (!authLoading) {
      void fetchProjects();
    }
  }, [authLoading, fetchProjects]);

  const handleDeleteProject = useCallback(
    async (projectId: string) => {
      const token = getToken();
      if (!token || !data) return;

      const previousData = { ...data, items: [...data.items] };
      // Optimistic removal
      setData(prev => {
        if (!prev) return prev;
        const items = prev.items.filter(p => p.id !== projectId);
        return { ...prev, items, meta: { ...prev.meta, total: prev.meta.total - 1 } };
      });

      try {
        const res = await fetch(`${API_URL}/projects/${projectId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          const json = await res.json().catch(() => ({}));
          throw new Error((json as { message?: string }).message ?? 'Erreur de suppression');
        }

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
                  await fetch(`${API_URL}/projects/${projectId}/restore`, {
                    method: 'PATCH',
                    headers: { Authorization: `Bearer ${t}` },
                  });
                  void fetchProjects();
                  toast('Projet restauré', { type: 'success', duration: 3000 });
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
        // Revert
        setData(previousData);
        toast((err as { message?: string }).message ?? 'Erreur de suppression', {
          type: 'error',
          duration: 5000,
        });
      }
    },
    [getToken, data, toast, fetchProjects]
  );

  // Hook must be called unconditionally (React rules of hooks)
  const projects = data?.items ?? [];

  const {
    statusFilter,
    searchQuery,
    sortField,
    sortOrder,
    setStatusFilter,
    setSearchQuery,
    toggleSort,
    resetFilters,
    filteredProjects,
    statusCounts,
    hasActiveFilters,
  } = useProjectFilters(projects);

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
        <div className="mb-8">
          <Skeleton className="h-8 w-64 rounded-lg" />
          <Skeleton className="mt-2 h-5 w-32 rounded-lg" />
        </div>
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass rounded-2xl p-5 shadow-lg shadow-black/5">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="mt-3 h-8 w-16" />
            </div>
          ))}
        </div>
        <ProjectsSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
        <div role="alert" className="glass rounded-2xl border-red-200/50 p-4 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  const isEmpty = projects.length === 0;
  const isFilterEmpty = !isEmpty && filteredProjects.length === 0;

  return (
    <div className="animate-fade-in mx-auto max-w-6xl px-4 py-8 md:px-6">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
          Bon retour, {user?.name ?? user?.email?.split('@')[0] ?? 'utilisateur'}
        </h1>
        <p className="mt-1 text-slate-500">Tableau de bord</p>
      </div>

      {/* Stat Cards */}
      {!isEmpty && data && (
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="glass rounded-2xl p-5 shadow-lg shadow-black/5">
            <p className="text-sm font-medium text-slate-500">Total projets</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{data.meta.total}</p>
          </div>
          <div className="glass rounded-2xl p-5 shadow-lg shadow-black/5">
            <p className="text-sm font-medium text-amber-600">Brouillons</p>
            <p className="mt-2 text-3xl font-bold text-amber-700">{statusCounts['DRAFT'] ?? 0}</p>
          </div>
          <div className="glass rounded-2xl p-5 shadow-lg shadow-black/5">
            <p className="text-sm font-medium text-indigo-600">En cours</p>
            <p className="mt-2 text-3xl font-bold text-indigo-700">
              {statusCounts['IN_PROGRESS'] ?? 0}
            </p>
          </div>
          <div className="glass rounded-2xl p-5 shadow-lg shadow-black/5">
            <p className="text-sm font-medium text-green-600">Terminés</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {statusCounts['COMPLETE'] ?? 0}
            </p>
          </div>
        </div>
      )}

      {/* Projects Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Projets</h2>
          {data && data.meta.total > 0 && hasActiveFilters && (
            <p className="mt-0.5 text-sm text-slate-500">
              {filteredProjects.length} sur {data.meta.total} projet
              {data.meta.total > 1 ? 's' : ''}
            </p>
          )}
        </div>
        {!isEmpty && !isReviewer && (
          <Button onClick={() => router.push('/projects/new')}>
            <PlusIcon className="mr-2 h-4 w-4" />
            Nouveau projet
          </Button>
        )}
      </div>

      {isEmpty ? (
        <ProjectsEmpty isReviewer={isReviewer} />
      ) : (
        <>
          <ProjectsToolbar
            statusFilter={statusFilter}
            searchQuery={searchQuery}
            statusCounts={statusCounts}
            hasActiveFilters={hasActiveFilters}
            onStatusChange={setStatusFilter}
            onSearchChange={setSearchQuery}
            onResetFilters={resetFilters}
          />

          {isFilterEmpty ? (
            <ProjectsFilterEmpty onResetFilters={resetFilters} />
          ) : (
            <div className="glass overflow-hidden rounded-2xl shadow-lg shadow-black/5">
              <div className="hidden items-center gap-4 border-b border-white/20 px-4 py-2.5 text-xs font-medium tracking-wide text-slate-500 uppercase md:flex">
                <button
                  type="button"
                  onClick={() => toggleSort('name')}
                  className="flex flex-1 items-center transition-colors hover:text-slate-700"
                >
                  Nom
                  <SortIndicator field="name" sortField={sortField} sortOrder={sortOrder} />
                </button>
                <button
                  type="button"
                  onClick={() => toggleSort('status')}
                  className="flex w-20 items-center justify-center transition-colors hover:text-slate-700"
                >
                  Statut
                  <SortIndicator field="status" sortField={sortField} sortOrder={sortOrder} />
                </button>
                {isAdmin && <span className="hidden w-32 lg:block">Créateur</span>}
                <button
                  type="button"
                  onClick={() => toggleSort('updatedAt')}
                  className="flex w-28 items-center justify-end transition-colors hover:text-slate-700"
                >
                  Modifié
                  <SortIndicator field="updatedAt" sortField={sortField} sortOrder={sortOrder} />
                </button>
                <span className="w-8" />
              </div>

              {filteredProjects.map(project => (
                <ProjectRow
                  key={project.id}
                  project={project}
                  showCreator={isAdmin}
                  onDelete={isReviewer ? undefined : handleDeleteProject}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
