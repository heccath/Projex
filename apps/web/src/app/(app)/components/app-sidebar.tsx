'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth, useSession } from '@repo/auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

/* ── Icons ─────────────────────────────────────────── */

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function FolderIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function GearIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function LogOutIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

/* ── Nav config ─────────────────────────────────────── */

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  dot?: string; // Tailwind bg color for the dot indicator
}

const mainNav: NavItem[] = [
  { href: '/dashboard', label: 'Tableau de bord', icon: HomeIcon, dot: 'bg-indigo-400' },
  { href: '/projects/new', label: 'Nouveau projet', icon: FolderIcon, dot: 'bg-emerald-400' },
];

const workspaceNav: NavItem[] = [
  { href: '/settings/team', label: 'Membres', icon: UsersIcon, dot: 'bg-amber-400' },
  { href: '/settings', label: 'Paramètres', icon: GearIcon, dot: 'bg-slate-400' },
];

/* ── Types ──────────────────────────────────────────── */

interface RecentProject {
  id: string;
  name: string;
}

/* ── Helpers ─────────────────────────────────────────── */

function getInitial(user: { name?: string; email?: string } | null): string {
  if (!user) return '?';
  const source = user.name || user.email || '?';
  return source.charAt(0).toUpperCase();
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mt-6 mb-2 px-4 text-[11px] font-semibold tracking-widest text-indigo-400/70 uppercase">
      {children}
    </h3>
  );
}

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const isActive =
    item.href === '/settings'
      ? pathname === '/settings' ||
        (pathname.startsWith('/settings/') && !pathname.startsWith('/settings/team'))
      : pathname === item.href || pathname.startsWith(item.href + '/');

  return (
    <li>
      <Link
        href={item.href}
        className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-[13px] transition-all duration-150 ${
          isActive
            ? 'bg-indigo-50 font-medium text-indigo-700'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
        }`}
      >
        {item.dot && (
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${isActive ? 'bg-indigo-500' : item.dot}`}
          />
        )}
        <item.icon
          className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}
        />
        {item.label}
      </Link>
    </li>
  );
}

/* ── Component ──────────────────────────────────────── */

export function AppSidebar({ collapsed = false }: { collapsed?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut, isLoading: authLoading } = useAuth();
  const { getToken } = useSession();
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([]);

  const fetchRecent = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/projects?limit=5&sortBy=updatedAt&sortOrder=desc`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const json = (await res.json()) as { items: RecentProject[] };
      setRecentProjects(json.items);
    } catch {
      // silently ignore
    }
  }, [getToken]);

  useEffect(() => {
    if (!authLoading) {
      void fetchRecent();
    }
  }, [authLoading, fetchRecent]);

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <aside
      className={`hidden flex-col border-r border-slate-200/60 bg-white/80 backdrop-blur-xl transition-all duration-200 md:flex ${collapsed ? 'w-0 overflow-hidden' : 'w-64'}`}
    >
      {/* Logo */}
      <div className="px-5 py-5">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-sm font-bold text-white shadow-lg shadow-indigo-500/25">
            P
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900">Projex</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-1">
        <ul className="space-y-0.5">
          {mainNav.map(item => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </ul>

        {/* Recent Projects */}
        {recentProjects.length > 0 && (
          <div>
            <SectionLabel>Projets récents</SectionLabel>
            <ul className="space-y-0.5">
              {recentProjects.map(project => {
                const projectPath = `/projects/${project.id}`;
                const isActive = pathname === projectPath || pathname.startsWith(projectPath + '/');
                return (
                  <li key={project.id}>
                    <Link
                      href={projectPath}
                      className={`flex items-center gap-3 rounded-lg px-4 py-2 text-[13px] transition-all duration-150 ${
                        isActive
                          ? 'bg-indigo-50 font-medium text-indigo-700'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${isActive ? 'bg-indigo-500' : 'bg-violet-300'}`}
                      />
                      <FolderIcon
                        className={`h-4 w-4 shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}
                      />
                      <span className="truncate">{project.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {recentProjects.length === 0 && !authLoading && (
          <div>
            <SectionLabel>Projets récents</SectionLabel>
            <p className="px-4 text-xs text-slate-400">Aucun projet</p>
          </div>
        )}

        {/* Workspace section */}
        <SectionLabel>Espace de travail</SectionLabel>
        <ul className="space-y-0.5">
          {workspaceNav.map(item => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </ul>
      </nav>

      {/* User Profile */}
      <div className="mx-3 mb-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 text-sm font-semibold text-white shadow-sm">
            {getInitial(user)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">
              {user?.name ?? user?.email}
            </p>
            {user?.name && <p className="truncate text-xs text-slate-400">{user.email}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="mt-3 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-slate-500 transition-colors hover:bg-white hover:text-slate-700"
        >
          <LogOutIcon className="h-3.5 w-3.5" />
          Se déconnecter
        </button>
      </div>
    </aside>
  );
}
