'use client';

import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@repo/auth';
import { AUTH } from '@repo/constants';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, useToast } from '@repo/ui';

function getInitial(name?: string, email?: string): string {
  const source = name || email || '?';
  return source.charAt(0).toUpperCase();
}

export function SettingsContent() {
  const { user, isLoading, updatePassword } = useAuth();
  const { update } = useUser();
  const { toast } = useToast();

  // Profile form
  const [name, setName] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user?.name]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileLoading(true);

    try {
      await update({ name });
      toast('Profil mis à jour', { type: 'success', duration: 3000 });
    } catch (err) {
      setProfileError((err as { message?: string }).message ?? 'Erreur lors de la mise à jour');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    if (newPassword.length < AUTH.MIN_PASSWORD_LENGTH) {
      setPasswordError(
        `Le mot de passe doit contenir au moins ${AUTH.MIN_PASSWORD_LENGTH} caractères`
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Les mots de passe ne correspondent pas');
      return;
    }

    setPasswordLoading(true);

    try {
      await updatePassword({ currentPassword, newPassword });
      toast('Mot de passe mis à jour', { type: 'success', duration: 3000 });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(
        (err as { message?: string }).message ?? 'Erreur lors du changement de mot de passe'
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  const isEmailProvider = !user?.provider || user.provider === 'email';

  return (
    <div className="animate-fade-in mx-auto max-w-2xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">Paramètres</h1>

      {/* Profile card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Profil</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xl font-semibold text-indigo-700">
              {getInitial(user?.name, user?.email)}
            </div>
            <div>
              <p className="font-medium text-slate-900">{user?.name ?? 'Sans nom'}</p>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>

          {profileError && (
            <div
              role="alert"
              aria-live="polite"
              className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {profileError}
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <Input
              label="Email"
              id="email"
              type="email"
              value={user?.email ?? ''}
              disabled
              helperText="L'email ne peut pas être modifié"
            />

            <Input
              label="Nom"
              id="name"
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Votre nom"
              autoComplete="name"
            />

            <Button type="submit" isLoading={profileLoading}>
              Enregistrer
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Password card — only for email/password users */}
      {isEmailProvider && (
        <Card>
          <CardHeader>
            <CardTitle>Changer le mot de passe</CardTitle>
          </CardHeader>
          <CardContent>
            {passwordError && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {passwordError}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <Input
                label="Mot de passe actuel"
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                required
                autoComplete="current-password"
              />

              <Input
                label="Nouveau mot de passe"
                id="new-password"
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                required
                autoComplete="new-password"
                helperText={`Minimum ${AUTH.MIN_PASSWORD_LENGTH} caractères`}
              />

              <Input
                label="Confirmer le nouveau mot de passe"
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
              />

              <Button type="submit" isLoading={passwordLoading}>
                Modifier le mot de passe
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
