import { PROJECT_STATUS } from '@repo/constants';

export const STATUS_CONFIG: Record<
  string,
  { label: string; variant: 'draft' | 'in_progress' | 'complete' }
> = {
  [PROJECT_STATUS.DRAFT]: { label: 'Brouillon', variant: 'draft' },
  [PROJECT_STATUS.IN_PROGRESS]: { label: 'En cours', variant: 'in_progress' },
  [PROJECT_STATUS.COMPLETE]: { label: 'Terminé', variant: 'complete' },
};

export type StatusFilter = 'ALL' | 'DRAFT' | 'IN_PROGRESS' | 'COMPLETE';

export const FILTER_TABS: { value: StatusFilter; label: string }[] = [
  { value: 'ALL', label: 'Tous' },
  { value: 'DRAFT', label: 'Brouillon' },
  { value: 'IN_PROGRESS', label: 'En cours' },
  { value: 'COMPLETE', label: 'Terminé' },
];
