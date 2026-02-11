'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@repo/auth';

export function CallbackContent() {
  const { isAuthenticated, isLoading, error } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (error) {
    return (
      <div className="text-center">
        <p className="mb-4 text-red-600">{error.message}</p>
        <a href="/register" className="text-indigo-600 hover:underline">
          Retour à l&apos;inscription
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 py-12">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      <p className="text-gray-600">Connexion en cours...</p>
    </div>
  );
}
