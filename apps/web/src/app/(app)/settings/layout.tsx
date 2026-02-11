'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const settingsTabs = [
  { href: '/settings', label: 'Profil' },
  { href: '/settings/api-keys', label: 'Clés API' },
  { href: '/settings/ai', label: 'IA' },
  { href: '/settings/team', label: 'Équipe' },
  { href: '/settings/privacy', label: 'Confidentialité' },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div>
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-6">
          <nav className="flex gap-6">
            {settingsTabs.map(tab => {
              const isActive =
                tab.href === '/settings'
                  ? pathname === '/settings'
                  : pathname === tab.href || pathname.startsWith(tab.href + '/');
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
      {children}
    </div>
  );
}
