'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth, useSession } from '@repo/auth';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  Input,
  useToast,
} from '@repo/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export function PrivacyContent() {
  const { getToken, isLoading: sessionLoading } = useSession();
  const { user, signOut } = useAuth();
  const { toast } = useToast();

  const [exporting, setExporting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmCheck, setConfirmCheck] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const isOAuth = user?.provider && user.provider !== 'email';

  const handleExport = async () => {
    const token = getToken();
    if (!token) return;

    setExporting(true);
    try {
      const res = await fetch(`${API_URL}/users/me/export`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { message?: string }).message ?? 'Erreur');
      }

      // Download as JSON
      const json = await res.json();
      const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `projex-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast('Vos données sont prêtes au téléchargement', { type: 'success', duration: 3000 });
    } catch (err) {
      toast((err as { message?: string }).message ?? "Erreur lors de l'export", {
        type: 'error',
        duration: 5000,
      });
    } finally {
      setExporting(false);
    }
  };

  const handleDelete = async () => {
    const token = getToken();
    if (!token) return;

    if (!isOAuth && !password.trim()) {
      setDeleteError('Veuillez saisir votre mot de passe');
      return;
    }
    if (isOAuth && !confirmCheck) {
      setDeleteError('Veuillez confirmer la suppression');
      return;
    }

    setDeleting(true);
    setDeleteError(null);

    try {
      const res = await fetch(`${API_URL}/users/me`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(isOAuth ? { confirm: true } : { password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { message?: string }).message ?? 'Erreur');
      }

      toast('Votre demande de suppression a été enregistrée', { type: 'success', duration: 5000 });
      setDeleteOpen(false);
      // Sign out after deletion request
      setTimeout(() => void signOut(), 1500);
    } catch (err) {
      setDeleteError((err as { message?: string }).message ?? 'Erreur');
    } finally {
      setDeleting(false);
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
      <nav className="mb-6 flex items-center gap-1 text-sm text-slate-500">
        <Link href="/dashboard" className="transition-colors hover:text-slate-700">
          Dashboard
        </Link>
        <span className="text-slate-300">/</span>
        <Link href="/settings" className="transition-colors hover:text-slate-700">
          Paramètres
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">Confidentialité</span>
      </nav>

      <h1 className="mb-6 text-2xl font-semibold text-slate-900">Confidentialité & Données</h1>

      {/* Data categories */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Vos données personnelles</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-slate-600">
            Conformément au RGPD, vous pouvez accéder et exporter toutes vos données personnelles.
          </p>

          <div className="mb-6 space-y-2">
            {[
              { label: 'Profil', desc: "Nom, email, date d'inscription" },
              { label: 'Projets', desc: 'Noms, descriptions, statuts' },
              { label: 'Documentation', desc: 'Sections générées pour vos projets' },
              { label: 'Prompts', desc: 'Prompts IA générés' },
              { label: 'Utilisation IA', desc: 'Historique de consommation de tokens' },
            ].map(item => (
              <div
                key={item.label}
                className="flex items-start gap-3 rounded-lg border border-slate-100 p-3"
              >
                <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-indigo-400" />
                <div>
                  <p className="text-sm font-medium text-slate-900">{item.label}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <Button onClick={() => void handleExport()} isLoading={exporting}>
            Télécharger mes données
          </Button>

          <p className="mt-2 text-xs text-slate-400">
            L&apos;export contient vos données au format JSON. Les clés API ne sont jamais incluses.
          </p>
        </CardContent>
      </Card>

      {/* Privacy policy link */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Politique de confidentialité</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-sm text-slate-600">
            Consultez notre politique de confidentialité pour comprendre comment vos données sont
            traitées.
          </p>
          <Link
            href="/privacy"
            className="text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-800"
          >
            Voir la politique de confidentialité →
          </Link>
        </CardContent>
      </Card>

      {/* Account deletion */}
      <Card className="border-red-100">
        <CardHeader>
          <CardTitle className="text-red-700">Zone dangereuse</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-slate-600">
            La suppression de votre compte est définitive après 30 jours. Un email de confirmation
            avec un lien d&apos;annulation vous sera envoyé.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setDeleteOpen(true);
              setPassword('');
              setConfirmCheck(false);
              setDeleteError(null);
            }}
            className="border-red-200 text-red-600 hover:bg-red-50"
          >
            Supprimer mon compte
          </Button>
        </CardContent>
      </Card>

      {/* Delete confirmation dialog */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Supprimer votre compte ?</DialogTitle>
        <DialogDescription>
          Cette action supprimera définitivement votre compte et toutes vos données personnelles
          sous 30 jours. Les projets partagés resteront accessibles aux autres membres.
        </DialogDescription>

        <div className="mt-4 space-y-4">
          {deleteError && (
            <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {deleteError}
            </div>
          )}

          {isOAuth ? (
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                checked={confirmCheck}
                onChange={e => setConfirmCheck(e.target.checked)}
                className="mt-1 rounded border-slate-300"
              />
              <span className="text-sm text-slate-700">
                Je confirme vouloir supprimer mon compte
              </span>
            </label>
          ) : (
            <Input
              label="Mot de passe actuel"
              id="delete-password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={() => setDeleteOpen(false)}>
            Annuler
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => void handleDelete()}
            isLoading={deleting}
          >
            Confirmer la suppression
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
