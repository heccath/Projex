'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from '@repo/auth';
import {
  Badge,
  Button,
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  useToast,
} from '@repo/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

interface Member {
  id: string;
  userId: string;
  role: string;
  joinedAt: string;
  user: { id: string; name: string | null; email: string; image: string | null };
}

interface Invitation {
  id: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  expiresAt: string;
}

const ROLE_BADGE: Record<
  string,
  { label: string; variant: 'default' | 'draft' | 'in_progress' | 'complete' }
> = {
  ADMIN: { label: 'Admin', variant: 'complete' },
  PM: { label: 'PM', variant: 'in_progress' },
  REVIEWER: { label: 'Reviewer', variant: 'draft' },
};

export function TeamContent() {
  const { getToken, isLoading: sessionLoading } = useSession();
  const { toast } = useToast();

  const [members, setMembers] = useState<Member[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Invite modal
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'PM' | 'REVIEWER'>('PM');
  const [inviting, setInviting] = useState(false);

  // Role edit
  const [editRoleUserId, setEditRoleUserId] = useState<string | null>(null);
  const [newRole, setNewRole] = useState('');

  // Remove confirm
  const [removeUserId, setRemoveUserId] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  const fetchData = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    try {
      const [membersRes, invitationsRes] = await Promise.all([
        fetch(`${API_URL}/team/members`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/team/invitations`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (membersRes.ok) {
        setMembers((await membersRes.json()) as Member[]);
      }
      if (invitationsRes.ok) {
        setInvitations((await invitationsRes.json()) as Invitation[]);
      }
    } catch (err) {
      setError((err as { message?: string }).message ?? 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (!sessionLoading) void fetchData();
  }, [sessionLoading, fetchData]);

  const handleInvite = async () => {
    const token = getToken();
    if (!token || !inviteEmail.trim()) return;

    setInviting(true);
    try {
      const res = await fetch(`${API_URL}/team/invitations`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error((data as { message?: string }).message ?? 'Erreur');
      }

      toast(`Invitation envoyée à ${inviteEmail}`, { type: 'success', duration: 3000 });
      setShowInvite(false);
      setInviteEmail('');
      setInviteRole('PM');
      void fetchData();
    } catch (err) {
      toast((err as { message?: string }).message ?? 'Erreur', { type: 'error', duration: 5000 });
    } finally {
      setInviting(false);
    }
  };

  const handleUpdateRole = async (userId: string, role: string) => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/team/members/${userId}/role`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error((data as { message?: string }).message ?? 'Erreur');
      }

      toast('Rôle mis à jour', { type: 'success', duration: 3000 });
      setEditRoleUserId(null);
      void fetchData();
    } catch (err) {
      toast((err as { message?: string }).message ?? 'Erreur', { type: 'error', duration: 5000 });
    }
  };

  const handleRemoveMember = async () => {
    const token = getToken();
    if (!token || !removeUserId) return;

    setRemoving(true);
    try {
      const res = await fetch(`${API_URL}/team/members/${removeUserId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { message?: string }).message ?? 'Erreur');
      }

      toast("Membre retiré de l'équipe", { type: 'success', duration: 3000 });
      setRemoveUserId(null);
      void fetchData();
    } catch (err) {
      toast((err as { message?: string }).message ?? 'Erreur', { type: 'error', duration: 5000 });
    } finally {
      setRemoving(false);
    }
  };

  const handleCancelInvitation = async (invitationId: string) => {
    const token = getToken();
    if (!token) return;

    try {
      await fetch(`${API_URL}/team/invitations/${invitationId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      toast('Invitation annulée', { type: 'success', duration: 3000 });
      void fetchData();
    } catch {
      toast('Erreur', { type: 'error', duration: 3000 });
    }
  };

  if (sessionLoading || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-8">
        <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  const removeMember = members.find(m => m.userId === removeUserId);

  return (
    <div className="animate-fade-in mx-auto max-w-4xl px-6 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1 text-sm text-slate-500">
        <Link href="/dashboard" className="transition-colors hover:text-slate-700">
          Dashboard
        </Link>
        <span className="text-slate-300">/</span>
        <Link href="/settings" className="transition-colors hover:text-slate-700">
          Paramètres
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">Équipe</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Gestion de l&apos;équipe</h1>
        <Button onClick={() => setShowInvite(true)}>Inviter un membre</Button>
      </div>

      {/* Members list */}
      <div className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Membres ({members.length})</h2>
        <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
          {members.map(member => {
            const roleConfig = ROLE_BADGE[member.role] ?? ROLE_BADGE.PM;
            const isEditingRole = editRoleUserId === member.userId;

            return (
              <div key={member.id} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  {/* Avatar initials */}
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-medium text-slate-600">
                    {(member.user.name?.[0] ?? member.user.email[0]).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {member.user.name ?? member.user.email}
                    </p>
                    <p className="text-xs text-slate-500">{member.user.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isEditingRole ? (
                    <select
                      value={newRole}
                      onChange={e => {
                        void handleUpdateRole(member.userId, e.target.value);
                      }}
                      onBlur={() => setEditRoleUserId(null)}
                      className="rounded border border-slate-200 px-2 py-1 text-xs"
                      autoFocus
                    >
                      <option value="ADMIN">Admin</option>
                      <option value="PM">PM</option>
                      <option value="REVIEWER">Reviewer</option>
                    </select>
                  ) : (
                    <Badge variant={roleConfig.variant}>{roleConfig.label}</Badge>
                  )}

                  {!isEditingRole && (
                    <div className="relative">
                      <button
                        onClick={() => {
                          setEditRoleUserId(member.userId);
                          setNewRole(member.role);
                        }}
                        className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                        title="Modifier le rôle"
                      >
                        ···
                      </button>
                    </div>
                  )}

                  <button
                    onClick={() => setRemoveUserId(member.userId)}
                    className="rounded p-1 text-slate-300 transition-colors hover:bg-red-50 hover:text-red-500"
                    title="Retirer"
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pending invitations */}
      {invitations.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Invitations en attente ({invitations.length})
          </h2>
          <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
            {invitations.map(inv => (
              <div key={inv.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm text-slate-900">{inv.email}</p>
                  <p className="text-xs text-slate-500">
                    Rôle : {inv.role} · Expire le{' '}
                    {new Date(inv.expiresAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <button
                  onClick={() => void handleCancelInvitation(inv.id)}
                  className="rounded px-2 py-1 text-xs text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                >
                  Annuler
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Invite modal */}
      <Dialog open={showInvite} onClose={() => setShowInvite(false)}>
        <DialogTitle>Inviter un membre</DialogTitle>
        <DialogDescription>
          Envoyez une invitation par email pour rejoindre votre équipe.
        </DialogDescription>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={inviteEmail}
              onChange={e => setInviteEmail(e.target.value)}
              placeholder="colleague@example.com"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Rôle</label>
            <select
              value={inviteRole}
              onChange={e => setInviteRole(e.target.value as 'PM' | 'REVIEWER')}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            >
              <option value="PM">PM</option>
              <option value="REVIEWER">Reviewer</option>
            </select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={() => setShowInvite(false)}>
            Annuler
          </Button>
          <Button size="sm" onClick={() => void handleInvite()} isLoading={inviting}>
            Envoyer l&apos;invitation
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Remove member confirmation */}
      <Dialog open={!!removeUserId} onClose={() => setRemoveUserId(null)}>
        <DialogTitle>Retirer {removeMember?.user.name ?? removeMember?.user.email} ?</DialogTitle>
        <DialogDescription>
          Ce membre perdra l&apos;accès à tous les projets de l&apos;équipe.
        </DialogDescription>
        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={() => setRemoveUserId(null)}>
            Annuler
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => void handleRemoveMember()}
            isLoading={removing}
          >
            Retirer
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
