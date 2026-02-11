'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@repo/auth';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, useToast } from '@repo/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

interface ApiKeyStatus {
  source: 'platform' | 'personal';
  keyHint: string | null;
  provider: string;
  createdAt: string | null;
}

async function apiKeyFetch<T>(path: string, token: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}/api-keys${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options?.headers as Record<string, string>),
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error((data as { message?: string }).message ?? 'Erreur serveur');
  }

  return data as T;
}

export function ApiKeysContent() {
  const { getToken, isLoading: sessionLoading } = useSession();
  const { toast } = useToast();

  const [status, setStatus] = useState<ApiKeyStatus | null>(null);
  const [newKey, setNewKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    try {
      const data = await apiKeyFetch<ApiKeyStatus>('', token);
      setStatus(data);
    } catch {
      // Silently fail on initial load
    } finally {
      setFetching(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (!sessionLoading) {
      void fetchStatus();
    }
  }, [sessionLoading, fetchStatus]);

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const token = getToken();
    if (!token) return;

    if (!newKey.trim()) {
      setError('Veuillez saisir une clé API');
      return;
    }

    setLoading(true);

    try {
      const data = await apiKeyFetch<ApiKeyStatus>('', token, {
        method: 'POST',
        body: JSON.stringify({ apiKey: newKey }),
      });
      setStatus(data);
      setNewKey('');
      toast('Clé API enregistrée', { type: 'success', duration: 3000 });
    } catch (err) {
      setError((err as { message?: string }).message ?? "Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteKey = async () => {
    const token = getToken();
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const data = await apiKeyFetch<ApiKeyStatus>('', token, {
        method: 'DELETE',
      });
      setStatus(data);
      toast('Clé plateforme restaurée', { type: 'success', duration: 3000 });
    } catch (err) {
      setError((err as { message?: string }).message ?? 'Erreur lors de la suppression');
    } finally {
      setLoading(false);
    }
  };

  if (sessionLoading || fetching) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  const isPersonal = status?.source === 'personal';

  return (
    <div className="animate-fade-in mx-auto max-w-2xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">Clés API</h1>

      {/* Active source */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Source active</CardTitle>
        </CardHeader>
        <CardContent>
          {isPersonal ? (
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
                Votre clé personnelle
              </span>
              <code className="text-sm text-slate-500">{status?.keyHint}</code>
            </div>
          ) : (
            <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
              Clé plateforme (défaut)
            </span>
          )}
        </CardContent>
      </Card>

      {/* Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Configurer votre clé</CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {isPersonal ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Votre clé personnelle est active :{' '}
                <code className="font-medium text-slate-900">{status?.keyHint}</code>
              </p>
              <Button variant="outline" onClick={handleDeleteKey} isLoading={loading}>
                Revenir à la clé plateforme
              </Button>
              <p className="text-xs text-slate-400">
                Cela supprimera votre clé personnelle de façon permanente.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSaveKey} className="space-y-4">
              <Input
                label="Clé API OpenRouter"
                id="api-key"
                type="password"
                value={newKey}
                onChange={e => setNewKey(e.target.value)}
                placeholder="sk-or-v1-..."
                autoComplete="off"
              />
              <Button type="submit" isLoading={loading}>
                Enregistrer la clé
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
