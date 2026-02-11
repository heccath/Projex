'use client';

import { Button } from '@repo/ui';

function FilterIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  );
}

interface ProjectsFilterEmptyProps {
  onResetFilters: () => void;
}

export function ProjectsFilterEmpty({ onResetFilters }: ProjectsFilterEmptyProps) {
  return (
    <div className="glass flex flex-col items-center justify-center rounded-2xl py-16 text-center shadow-lg shadow-black/5">
      <FilterIcon className="mb-4 h-10 w-10 text-slate-300" />
      <p className="mb-1 text-sm font-medium text-slate-700">
        Aucun projet ne correspond à vos filtres
      </p>
      <p className="mb-6 text-sm text-slate-400">Essayez de modifier vos critères de recherche</p>
      <Button variant="ghost" size="sm" onClick={onResetFilters}>
        Réinitialiser les filtres
      </Button>
    </div>
  );
}
