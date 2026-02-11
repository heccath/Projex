'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from '@repo/auth';
import { Button, useToast } from '@repo/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

interface InvitationData {
  id: string;
  email: string;
  role: string;
  status: string;
  tenant: { id: string; name: string };
}

export function InviteContent() {
  const params = useParams();
  const token = params.token as string;
  const router = useRouter();
  const { getToken, isLoading: sessionLoading } = useSession();
  const { toast } = useToast();

  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accepting, setAccepting] = useState(false);

  // Fetch invitation info (public endpoint)
  const fetchInvitation = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/invitations/${token}`);
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error((data as { message?: string }).message ?? 'Invitation invalide');
      }

      setInvitation(data as InvitationData);
    } catch (err) {
      setError((err as { message?: string }).message ?? 'Invitation invalide');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void fetchInvitation();
  }, [fetchInvitation]);

  const handleAccept = async () => {
    const authToken = getToken();
    if (!authToken) {
      // User not logged in — redirect to login with return URL
      router.push(`/login?redirect=/invite/${token}`);
      return;
    }

    setAccepting(true);
    try {
      const res = await fetch(`${API_URL}/invitations/${token}/accept`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error((data as { message?: string }).message ?? 'Erreur');
      }

      toast("Invitation acceptée ! Bienvenue dans l'équipe.", {
        type: 'success',
        duration: 3000,
      });
      router.push('/dashboard');
    } catch (err) {
      toast((err as { message?: string }).message ?? 'Erreur', {
        type: 'error',
        duration: 5000,
      });
    } finally {
      setAccepting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="mx-4 w-full max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
          <div className="mb-4 text-4xl">&#128683;</div>
          <h1 className="text-xl font-bold text-slate-900">Invitation invalide</h1>
          <p className="mt-2 text-sm text-slate-500">
            {error ?? "Cette invitation n'existe pas ou a expiré."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in flex min-h-[50vh] items-center justify-center">
      <div className="mx-4 w-full max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
        <div className="mb-4 text-4xl">&#9993;&#65039;</div>
        <h1 className="text-xl font-bold text-slate-900">Invitation à rejoindre</h1>
        <p className="mt-2 text-lg font-semibold text-indigo-600">{invitation.tenant.name}</p>
        <p className="mt-3 text-sm text-slate-500">
          Vous avez été invité en tant que{' '}
          <span className="font-medium text-slate-700">
            {invitation.role === 'PM' ? 'Chef de projet' : 'Reviewer'}
          </span>
        </p>

        <div className="mt-6">
          {sessionLoading ? (
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          ) : (
            <Button onClick={handleAccept} isLoading={accepting}>
              Accepter l&apos;invitation
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
