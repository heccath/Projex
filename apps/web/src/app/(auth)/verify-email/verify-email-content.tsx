'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@repo/auth';
import { Button, Card, CardContent, CardFooter, CardHeader, CardTitle } from '@repo/ui';

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const { verifyEmail } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      setStatus('error');
      setErrorMessage('Token de vérification manquant');
      return;
    }

    verifyEmail(token)
      .then(() => setStatus('success'))
      .catch((err: Error) => {
        setStatus('error');
        setErrorMessage(err.message || 'Erreur lors de la vérification');
      });
  }, [searchParams, verifyEmail]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {status === 'loading' && 'Vérification en cours...'}
          {status === 'success' && 'Email vérifié'}
          {status === 'error' && 'Erreur de vérification'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {status === 'loading' && (
          <p className="text-gray-600">Nous vérifions votre adresse email...</p>
        )}
        {status === 'success' && (
          <p className="text-gray-600">
            Votre adresse email a été vérifiée avec succès. Vous pouvez maintenant vous connecter.
          </p>
        )}
        {status === 'error' && (
          <div role="alert" aria-live="polite" className="text-red-600">
            {errorMessage}
          </div>
        )}
      </CardContent>
      <CardFooter>
        <a href="/login" className="w-full">
          <Button variant="primary" size="lg" className="w-full">
            {status === 'success' ? 'Se connecter' : 'Retour à la connexion'}
          </Button>
        </a>
      </CardFooter>
    </Card>
  );
}

export function VerifyEmailContent() {
  return (
    <Suspense
      fallback={
        <Card>
          <CardHeader>
            <CardTitle>Vérification en cours...</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Nous vérifions votre adresse email...</p>
          </CardContent>
        </Card>
      }
    >
      <VerifyEmailInner />
    </Suspense>
  );
}
