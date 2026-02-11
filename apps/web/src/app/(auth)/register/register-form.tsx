'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@repo/auth';
import { AUTH, REGEX } from '@repo/constants';
import { Button, Input } from '@repo/ui';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function CheckIcon({ active }: { active: boolean }) {
  return (
    <svg
      className={`h-3.5 w-3.5 ${active ? 'text-green-500' : 'text-slate-300'}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function RegisterForm() {
  const { signUp, signInWithProvider, isLoading, error } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const passwordChecks = {
    length: password.length >= AUTH.MIN_PASSWORD_LENGTH,
    match: password.length > 0 && confirmPassword.length > 0 && password === confirmPassword,
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!REGEX.EMAIL.test(email)) {
      setFormError('Adresse email invalide');
      return;
    }
    if (!passwordChecks.length) {
      setFormError(`Le mot de passe doit contenir au moins ${AUTH.MIN_PASSWORD_LENGTH} caractères`);
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Les mots de passe ne correspondent pas');
      return;
    }

    try {
      await signUp({ email, password, name: name || undefined });
      setSuccess(true);
    } catch {
      // error is handled by useAuth error state
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      await signInWithProvider('google');
    } catch {
      // error is handled by useAuth error state
    }
  };

  if (success) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <svg
            className="h-8 w-8 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-slate-900">Vérifiez votre email</h2>
        <p className="mt-3 text-sm text-slate-500">
          Un email de vérification a été envoyé à{' '}
          <strong className="text-slate-700">{email}</strong>.
          <br />
          Cliquez sur le lien pour activer votre compte.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-500"
        >
          Retour à la connexion
        </Link>
      </div>
    );
  }

  const displayError = formError || error?.message;

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Créer un compte</h1>
        <p className="mt-2 text-sm text-slate-500">
          Commencez à générer votre documentation en quelques minutes
        </p>
      </div>

      <Button
        variant="outline"
        size="lg"
        onClick={() => void handleGoogleSignUp()}
        disabled={isLoading}
        className="flex w-full items-center justify-center gap-3 border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50"
      >
        <GoogleIcon />
        Continuer avec Google
      </Button>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-slate-50 px-3 text-slate-400">ou par email</span>
        </div>
      </div>

      {displayError && (
        <div
          role="alert"
          aria-live="polite"
          className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <svg
            className="h-4 w-4 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {displayError}
        </div>
      )}

      <form onSubmit={e => void handleSubmit(e)} className="space-y-4">
        <Input
          label="Nom"
          id="name"
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          autoComplete="name"
          placeholder="Votre nom"
        />

        <Input
          label="Email"
          id="email"
          type="email"
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
          autoComplete="email"
          placeholder="vous@exemple.com"
        />

        <div className="relative">
          <Input
            label="Mot de passe"
            id="password"
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="new-password"
            placeholder="Choisissez un mot de passe"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute top-[34px] right-3 text-slate-400 transition-colors hover:text-slate-600"
            aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </div>

        <Input
          label="Confirmer le mot de passe"
          id="confirm-password"
          type={showPassword ? 'text' : 'password'}
          required
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
          placeholder="Confirmez le mot de passe"
        />

        {/* Password strength indicators */}
        {password.length > 0 && (
          <div className="flex gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <CheckIcon active={passwordChecks.length} />
              <span className={passwordChecks.length ? 'text-green-600' : 'text-slate-400'}>
                {AUTH.MIN_PASSWORD_LENGTH}+ caractères
              </span>
            </span>
            {confirmPassword.length > 0 && (
              <span className="flex items-center gap-1.5">
                <CheckIcon active={passwordChecks.match} />
                <span className={passwordChecks.match ? 'text-green-600' : 'text-slate-400'}>
                  Mots de passe identiques
                </span>
              </span>
            )}
          </div>
        )}

        <Button type="submit" size="lg" isLoading={isLoading} className="w-full">
          Créer un compte
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-500">
        Déjà un compte ?{' '}
        <Link
          href="/login"
          className="font-medium text-indigo-600 transition-colors hover:text-indigo-500"
        >
          Se connecter
        </Link>
      </p>
    </div>
  );
}
