'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth, useSession } from '@repo/auth';
import { QUOTA } from '@repo/constants';
import { Badge, Card, CardContent, CardHeader, CardTitle } from '@repo/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

interface TeamUsageEntry {
  userId: string;
  userName: string | null;
  userEmail: string;
  tokensUsed: number;
  periodStart: string;
  periodEnd: string;
}

type SortField = 'name' | 'tokensUsed';
type SortDir = 'asc' | 'desc';

const PERIODS = [
  { value: 'current', label: 'Mois courant' },
  { value: 'previous', label: 'Mois précédent' },
  { value: 'last3', label: '3 derniers mois' },
];

export function UsageContent() {
  const { getToken, isLoading: sessionLoading } = useSession();
  const { user } = useAuth();

  const [entries, setEntries] = useState<TeamUsageEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('current');
  const [sortField, setSortField] = useState<SortField>('tokensUsed');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const userRole = (user?.metadata?.role as string) ?? 'PM';
  const tokenLimit = QUOTA.MONTHLY_TOKEN_LIMIT;

  const fetchData = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/ai/team-usage?period=${period}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        setEntries((await res.json()) as TeamUsageEntry[]);
      }
    } catch {
      // Silently handle
    } finally {
      setLoading(false);
    }
  }, [getToken, period]);

  useEffect(() => {
    if (!sessionLoading) void fetchData();
  }, [sessionLoading, fetchData]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'tokensUsed' ? 'desc' : 'asc');
    }
  };

  if (userRole !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-4xl px-6 py-8">
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          Accès réservé aux administrateurs.
        </div>
      </div>
    );
  }

  if (sessionLoading || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  const sortedEntries = [...entries].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    if (sortField === 'name') {
      return (a.userName ?? a.userEmail).localeCompare(b.userName ?? b.userEmail) * dir;
    }
    return (a.tokensUsed - b.tokensUsed) * dir;
  });

  const totalTokens = entries.reduce((sum, e) => sum + e.tokensUsed, 0);
  const totalLimit = entries.length * tokenLimit;
  const teamPercent = totalLimit > 0 ? Math.min((totalTokens / totalLimit) * 100, 100) : 0;

  const sortArrow = (field: SortField) =>
    sortField === field ? (sortDir === 'asc' ? ' \u2191' : ' \u2193') : '';

  return (
    <div className="animate-fade-in mx-auto max-w-4xl px-6 py-8">
      <nav className="mb-6 flex items-center gap-1 text-sm text-slate-500">
        <Link href="/dashboard" className="transition-colors hover:text-slate-700">
          Dashboard
        </Link>
        <span className="text-slate-300">/</span>
        <Link href="/settings" className="transition-colors hover:text-slate-700">
          Paramètres
        </Link>
        <span className="text-slate-300">/</span>
        <Link href="/settings/team" className="transition-colors hover:text-slate-700">
          Équipe
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">Utilisation IA</span>
      </nav>

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Utilisation IA de l&apos;équipe</h1>

        <select
          value={period}
          onChange={e => setPeriod(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        >
          {PERIODS.map(p => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      {/* Team total */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Consommation équipe</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-slate-600">
              {totalTokens.toLocaleString('fr-FR')} / {totalLimit.toLocaleString('fr-FR')} tokens
            </span>
            <span className="text-slate-400">{teamPercent.toFixed(1)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all"
              style={{ width: `${teamPercent}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Members table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th
                className="cursor-pointer px-4 py-3 text-left font-medium text-slate-600 hover:text-slate-900"
                onClick={() => handleSort('name')}
              >
                Membre{sortArrow('name')}
              </th>
              <th
                className="cursor-pointer px-4 py-3 text-right font-medium text-slate-600 hover:text-slate-900"
                onClick={() => handleSort('tokensUsed')}
              >
                Tokens{sortArrow('tokensUsed')}
              </th>
              <th className="px-4 py-3 text-right font-medium text-slate-600">Progression</th>
            </tr>
          </thead>
          <tbody>
            {sortedEntries.map(entry => {
              const percent =
                tokenLimit > 0 ? Math.min((entry.tokensUsed / tokenLimit) * 100, 100) : 0;
              const isCritical = percent >= 90;

              return (
                <tr
                  key={entry.userId}
                  className={`border-b border-slate-50 last:border-b-0 ${
                    isCritical ? 'bg-amber-50' : ''
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-900">
                        {entry.userName ?? entry.userEmail}
                      </span>
                      {isCritical && <Badge variant="draft">Quota critique</Badge>}
                    </div>
                    {entry.userName && <p className="text-xs text-slate-400">{entry.userEmail}</p>}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600">
                    {entry.tokensUsed.toLocaleString('fr-FR')} /{' '}
                    {tokenLimit.toLocaleString('fr-FR')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="ml-auto flex w-32 items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            isCritical ? 'bg-amber-500' : 'bg-indigo-500'
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="w-10 text-right text-xs text-slate-400">
                        {percent.toFixed(0)}%
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
            {sortedEntries.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-sm text-slate-400">
                  Aucune donnée d&apos;utilisation pour cette période.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
