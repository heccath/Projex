'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@repo/ui';

function FolderPlusIcon({ className }: { className?: string }) {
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
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      <line x1="12" y1="11" x2="12" y2="17" />
      <line x1="9" y1="14" x2="15" y2="14" />
    </svg>
  );
}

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

export function ProjectsEmpty({ isReviewer = false }: { isReviewer?: boolean }) {
  const router = useRouter();

  return (
    <div className="glass flex flex-col items-center justify-center rounded-2xl py-24 text-center shadow-lg shadow-black/5">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-indigo-500/10">
        <FolderPlusIcon className="h-10 w-10 text-indigo-400" />
      </div>
      {isReviewer ? (
        <>
          <h2 className="mb-2 text-lg font-semibold text-slate-900">Aucun projet à consulter.</h2>
          <p className="max-w-sm text-sm text-slate-500">
            Vous n&apos;avez pas encore de projets assignés. Contactez votre chef de projet ou
            admin.
          </p>
        </>
      ) : (
        <>
          <h2 className="mb-2 text-lg font-semibold text-slate-900">
            Bienvenue ! Créez votre premier projet.
          </h2>
          <p className="mb-8 max-w-sm text-sm text-slate-500">
            Décrivez votre projet et laissez l&apos;IA générer vos documents techniques.
          </p>
          <Button size="lg" onClick={() => router.push('/projects/new')}>
            <PlusIcon className="mr-2 h-5 w-5" />
            Nouveau projet
          </Button>
        </>
      )}
    </div>
  );
}
