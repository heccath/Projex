'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Badge,
  Button,
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DropdownContent,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from '@repo/ui';
import { formatRelativeDate } from './format-date';
import { STATUS_CONFIG } from './project-status';

function MoreIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="5" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="12" cy="19" r="1.5" />
    </svg>
  );
}

interface ProjectRowProps {
  project: {
    id: string;
    name: string;
    status: string;
    updatedAt: string;
    createdBy?: { id: string; name: string | null; email: string };
  };
  showCreator?: boolean;
  onDelete?: (id: string) => void;
}

export function ProjectRow({ project, showCreator, onDelete }: ProjectRowProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const statusConfig = STATUS_CONFIG[project.status] ?? STATUS_CONFIG['DRAFT'];

  return (
    <>
      <Link
        href={`/projects/${project.id}`}
        className="group flex items-center gap-4 border-b border-white/15 px-4 py-3 transition-colors last:border-b-0 hover:bg-white/40"
      >
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900 group-hover:text-indigo-600">
          {project.name}
        </span>

        <Badge variant={statusConfig.variant} className="shrink-0">
          {statusConfig.label}
        </Badge>

        {showCreator && (
          <span className="hidden w-32 truncate text-xs text-slate-500 lg:block">
            {project.createdBy?.name ?? project.createdBy?.email ?? '-'}
          </span>
        )}

        <span className="hidden w-28 text-right text-xs text-slate-400 md:block">
          {formatRelativeDate(project.updatedAt)}
        </span>

        {onDelete && (
          <div className="hidden shrink-0 md:block">
            <DropdownMenu>
              <DropdownTrigger>
                <button
                  type="button"
                  className="rounded p-1 text-slate-400 hover:bg-white/50 hover:text-slate-600"
                  aria-label="Plus d'actions"
                >
                  <MoreIcon className="h-4 w-4" />
                </button>
              </DropdownTrigger>
              <DropdownContent>
                <DropdownItem destructive onClick={() => setConfirmOpen(true)}>
                  Supprimer
                </DropdownItem>
              </DropdownContent>
            </DropdownMenu>
          </div>
        )}
      </Link>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Supprimer &laquo;&nbsp;{project.name}&nbsp;&raquo; ?</DialogTitle>
        <DialogDescription>
          Cette action est irréversible. Toute la documentation et les prompts seront supprimés.
        </DialogDescription>
        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={() => setConfirmOpen(false)}>
            Annuler
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              setConfirmOpen(false);
              onDelete?.(project.id);
            }}
          >
            Supprimer
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}
