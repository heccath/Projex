'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth, useSession } from '@repo/auth';
import { QUOTA } from '@repo/constants';
import { Button, Card, CardContent, CardHeader, CardTitle, useToast } from '@repo/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

interface AiModel {
  id: string;
  name: string;
  provider: string;
  pricing: { prompt: string; completion: string };
}

interface QuotaInfo {
  tokensUsed: number;
  limit: number;
  periodStart: string;
  periodEnd: string;
}

interface UserPreferences {
  preferredModel: string | null;
}

export function AiContent() {
  const { getToken, isLoading: sessionLoading } = useSession();
  const { user } = useAuth();
  const { toast } = useToast();

  const [models, setModels] = useState<AiModel[]>([]);
  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const userRole = (user?.metadata?.role as string) ?? 'PM';

  const fetchData = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    try {
      const [modelsRes, quotaRes, prefsRes] = await Promise.all([
        fetch(`${API_URL}/ai/models`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/ai/quota`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/ai/preference`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (modelsRes.ok) {
        setModels((await modelsRes.json()) as AiModel[]);
      }
      if (quotaRes.ok) {
        setQuota((await quotaRes.json()) as QuotaInfo);
      }
      if (prefsRes.ok) {
        const prefs = (await prefsRes.json()) as UserPreferences;
        setPreferences(prefs);
        setSelectedModel(prefs.preferredModel ?? '');
      }
    } catch {
      // Silently handle fetch errors
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (!sessionLoading) void fetchData();
  }, [sessionLoading, fetchData]);

  const handleSaveModel = async () => {
    const token = getToken();
    if (!token) return;

    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/ai/preference`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ model: selectedModel || null }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { message?: string }).message ?? 'Erreur');
      }

      const modelName = models.find(m => m.id === selectedModel)?.name ?? 'Défaut plateforme';
      toast(`Modèle mis à jour : ${modelName}`, { type: 'success', duration: 3000 });
      setPreferences({ preferredModel: selectedModel || null });
    } catch (err) {
      toast((err as { message?: string }).message ?? 'Erreur', { type: 'error', duration: 5000 });
    } finally {
      setSaving(false);
    }
  };

  if (sessionLoading || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  const usagePercent = quota ? Math.min((quota.tokensUsed / quota.limit) * 100, 100) : 0;
  const isWarning = usagePercent >= QUOTA.WARNING_THRESHOLD * 100;
  const isExceeded = usagePercent >= 100;
  const resetDate = quota?.periodEnd
    ? new Date(quota.periodEnd).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
    : null;

  const hasChanges = selectedModel !== (preferences?.preferredModel ?? '');

  return (
    <div className="animate-fade-in mx-auto max-w-2xl px-6 py-8">
      <nav className="mb-6 flex items-center gap-1 text-sm text-slate-500">
        <Link href="/dashboard" className="transition-colors hover:text-slate-700">
          Dashboard
        </Link>
        <span className="text-slate-300">/</span>
        <Link href="/settings" className="transition-colors hover:text-slate-700">
          Paramètres
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">IA</span>
      </nav>

      <h1 className="mb-6 text-2xl font-semibold text-slate-900">Configuration IA</h1>

      {/* Model selection */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Modèle IA</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-slate-600">
            Choisissez le modèle IA utilisé pour générer votre documentation et vos prompts.
          </p>

          <select
            value={selectedModel}
            onChange={e => setSelectedModel(e.target.value)}
            className="mb-4 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">Défaut plateforme</option>
            {models.map(model => (
              <option key={model.id} value={model.id}>
                {model.name} ({model.provider})
              </option>
            ))}
          </select>

          {hasChanges && (
            <Button onClick={handleSaveModel} isLoading={saving}>
              Enregistrer
            </Button>
          )}

          {!hasChanges && preferences?.preferredModel && (
            <p className="text-xs text-slate-400">
              Modèle actuel :{' '}
              {models.find(m => m.id === preferences.preferredModel)?.name ??
                preferences.preferredModel}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Quota usage */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Utilisation</CardTitle>
        </CardHeader>
        <CardContent>
          {quota ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">
                  {quota.tokensUsed.toLocaleString('fr-FR')} / {quota.limit.toLocaleString('fr-FR')}{' '}
                  tokens
                </span>
                <span
                  className={
                    isExceeded
                      ? 'font-medium text-red-600'
                      : isWarning
                        ? 'font-medium text-amber-600'
                        : 'text-slate-400'
                  }
                >
                  {usagePercent.toFixed(1)}%
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    isExceeded ? 'bg-red-500' : isWarning ? 'bg-amber-500' : 'bg-indigo-500'
                  }`}
                  style={{ width: `${Math.min(usagePercent, 100)}%` }}
                />
              </div>

              {resetDate && (
                <p className="text-xs text-slate-400">Réinitialisation le {resetDate}</p>
              )}

              {isExceeded && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  Quota mensuel atteint. Votre quota sera réinitialisé le {resetDate}.{' '}
                  <Link href="/settings/api-keys" className="font-medium underline">
                    Configurez votre propre clé API
                  </Link>{' '}
                  pour un usage illimité.
                </div>
              )}

              {isWarning && !isExceeded && (
                <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                  Attention : vous avez utilisé {usagePercent.toFixed(0)}% de votre quota mensuel.
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-400">Aucune donnée de consommation disponible.</p>
          )}
        </CardContent>
      </Card>

      {/* Admin link to team usage */}
      {userRole === 'ADMIN' && (
        <Card>
          <CardHeader>
            <CardTitle>Administration</CardTitle>
          </CardHeader>
          <CardContent>
            <Link
              href="/settings/team/usage"
              className="text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-800"
            >
              Voir l&apos;utilisation IA de l&apos;équipe →
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
