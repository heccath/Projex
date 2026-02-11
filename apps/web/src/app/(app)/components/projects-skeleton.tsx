import { Skeleton } from '@repo/ui';

export function ProjectsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div
      className="glass divide-y divide-white/20 rounded-2xl shadow-lg shadow-black/5"
      role="status"
      aria-label="Chargement des projets"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3">
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="hidden h-4 w-28 md:block" />
        </div>
      ))}
      <span className="sr-only">Chargement en cours...</span>
    </div>
  );
}
