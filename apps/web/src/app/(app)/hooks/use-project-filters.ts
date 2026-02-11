import { useMemo, useState } from 'react';
import type { StatusFilter } from '../components/project-status';

export type SortField = 'name' | 'updatedAt' | 'status';
export type SortOrder = 'asc' | 'desc';

interface ProjectItem {
  id: string;
  name: string;
  status: string;
  updatedAt: string;
}

const STATUS_ORDER: Record<string, number> = {
  DRAFT: 0,
  IN_PROGRESS: 1,
  COMPLETE: 2,
};

export function useProjectFilters(projects: ProjectItem[]) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('updatedAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: projects.length };
    for (const p of projects) {
      counts[p.status] = (counts[p.status] ?? 0) + 1;
    }
    return counts;
  }, [projects]);

  const toggleSort = (field: SortField) => {
    if (field === sortField) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const hasActiveFilters = statusFilter !== 'ALL' || searchQuery.length > 0;

  const resetFilters = () => {
    setStatusFilter('ALL');
    setSearchQuery('');
  };

  const filteredProjects = useMemo(() => {
    let result = [...projects];

    if (statusFilter !== 'ALL') {
      result = result.filter(p => p.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(p => p.name.toLowerCase().includes(q));
    }

    result.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'name':
          cmp = a.name.localeCompare(b.name, 'fr');
          break;
        case 'status':
          cmp = (STATUS_ORDER[a.status] ?? 0) - (STATUS_ORDER[b.status] ?? 0);
          break;
        case 'updatedAt':
        default:
          cmp = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [projects, statusFilter, searchQuery, sortField, sortOrder]);

  return {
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
  };
}
