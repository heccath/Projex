'use client';

import { Badge } from '@repo/ui';
import { FILTER_TABS, STATUS_CONFIG, type StatusFilter } from './project-status';

function SearchIcon({ className }: { className?: string }) {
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
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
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
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

interface ProjectsToolbarProps {
  statusFilter: StatusFilter;
  searchQuery: string;
  statusCounts: Record<string, number>;
  hasActiveFilters: boolean;
  onStatusChange: (status: StatusFilter) => void;
  onSearchChange: (query: string) => void;
  onResetFilters: () => void;
}

export function ProjectsToolbar({
  statusFilter,
  searchQuery,
  statusCounts,
  hasActiveFilters,
  onStatusChange,
  onSearchChange,
  onResetFilters,
}: ProjectsToolbarProps) {
  return (
    <div className="mb-4 space-y-3">
      {/* Row 1: Status pills + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrer par statut">
          {FILTER_TABS.map(tab => {
            const isActive = statusFilter === tab.value;
            const count = statusCounts[tab.value] ?? 0;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onStatusChange(tab.value)}
                className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white/50 text-slate-600 backdrop-blur-sm hover:bg-white/70'
                }`}
              >
                {tab.label}
                <span
                  className={`ml-1.5 text-xs ${isActive ? 'text-slate-300' : 'text-slate-400'}`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <SearchIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher un projet..."
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            className="glass-input w-full rounded-xl py-2 pr-8 pl-9 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
              aria-label="Effacer la recherche"
            >
              <XIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Row 2: Active filter badges */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">Filtres actifs :</span>
          {statusFilter !== 'ALL' && (
            <Badge
              variant={STATUS_CONFIG[statusFilter]?.variant ?? 'default'}
              className="inline-flex items-center gap-1"
            >
              {STATUS_CONFIG[statusFilter]?.label}
              <button
                type="button"
                onClick={() => onStatusChange('ALL')}
                aria-label="Retirer le filtre statut"
                className="ml-0.5 rounded-full hover:bg-black/10"
              >
                <XIcon className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {searchQuery && (
            <Badge variant="default" className="inline-flex items-center gap-1">
              &laquo; {searchQuery} &raquo;
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Retirer la recherche"
                className="ml-0.5 rounded-full hover:bg-black/10"
              >
                <XIcon className="h-3 w-3" />
              </button>
            </Badge>
          )}
          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs text-slate-500 underline hover:text-slate-700"
          >
            Tout effacer
          </button>
        </div>
      )}
    </div>
  );
}
