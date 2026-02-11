'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@repo/auth';
import { PROJECT_VALIDATION } from '@repo/constants';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Textarea,
  useToast,
} from '@repo/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export function NewProjectContent() {
  const { getToken, isLoading: sessionLoading } = useSession();
  const { toast } = useToast();
  const router = useRouter();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    description?: string;
    general?: string;
  }>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};

    if (!name.trim()) {
      newErrors.name = 'Le nom du projet est requis';
    }

    if (!description.trim()) {
      newErrors.description = 'La description est requise';
    } else if (description.trim().length < PROJECT_VALIDATION.DESCRIPTION_MIN_LENGTH) {
      newErrors.description = `La description doit contenir au moins ${PROJECT_VALIDATION.DESCRIPTION_MIN_LENGTH} caractères (${description.trim().length}/${PROJECT_VALIDATION.DESCRIPTION_MIN_LENGTH})`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!validate()) return;

    const token = getToken();
    if (!token) return;

    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          (data as { message?: string }).message ?? 'Erreur lors de la création du projet'
        );
      }

      toast('Projet créé', { type: 'success', duration: 3000 });
      router.push(`/projects/${(data as { id: string }).id}`);
    } catch (err) {
      setErrors({
        general: (err as { message?: string }).message ?? 'Erreur lors de la création du projet',
      });
    } finally {
      setLoading(false);
    }
  };

  if (sessionLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in mx-auto max-w-2xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">Nouveau projet</h1>

      <Card>
        <CardHeader>
          <CardTitle>Décrivez votre projet</CardTitle>
        </CardHeader>
        <CardContent>
          {errors.general && (
            <div
              role="alert"
              aria-live="polite"
              className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nom du projet"
              id="project-name"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Ex : Application de gestion RH"
              error={errors.name}
              maxLength={PROJECT_VALIDATION.NAME_MAX_LENGTH}
            />

            <Textarea
              label="Description"
              id="project-description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Décrivez votre projet en langage naturel. Quels sont les objectifs, les utilisateurs cibles, les fonctionnalités principales..."
              rows={6}
              error={errors.description}
              helperText={`${description.trim().length}/${PROJECT_VALIDATION.DESCRIPTION_MIN_LENGTH} caractères minimum`}
              maxLength={PROJECT_VALIDATION.DESCRIPTION_MAX_LENGTH}
            />

            <div className="flex gap-3">
              <Button type="submit" isLoading={loading}>
                Créer le projet
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => router.push('/dashboard')}
                disabled={loading}
              >
                Annuler
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
