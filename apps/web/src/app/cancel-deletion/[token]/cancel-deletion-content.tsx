'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@repo/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export function CancelDeletionContent() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<'success' | 'error' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleCancel = async () => {
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(`${API_URL}/cancel-deletion/${token}`, {
        method: 'POST',
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { message?: string }).message ?? 'Erreur');
      }

      setResult('success');
      setTimeout(() => router.push('/login'), 3000);
    } catch (err) {
      setResult('error');
      setErrorMsg((err as { message?: string }).message ?? 'Lien invalide ou expiré');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">Annuler la suppression</CardTitle>
        </CardHeader>
        <CardContent>
          {result === 'success' ? (
            <div className="space-y-4 text-center">
              <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
                Suppression annulée avec succès. Vous pouvez vous reconnecter normalement.
              </div>
              <Link
                href="/login"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
              >
                Se connecter
              </Link>
            </div>
          ) : result === 'error' ? (
            <div className="space-y-4 text-center">
              <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{errorMsg}</div>
              <Link href="/" className="text-sm font-medium text-indigo-600 hover:text-indigo-800">
                Retour à l&apos;accueil
              </Link>
            </div>
          ) : (
            <div className="space-y-4 text-center">
              <p className="text-sm text-slate-600">
                Cliquez sur le bouton ci-dessous pour annuler la suppression de votre compte. Vous
                pourrez ensuite vous reconnecter normalement.
              </p>
              <Button onClick={handleCancel} isLoading={loading} className="w-full">
                Annuler la suppression de mon compte
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
