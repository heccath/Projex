'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppBottomBar } from './components/app-bottom-bar';
import { AppSidebar } from './components/app-sidebar';
import { CommandPalette } from './components/command-palette';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const router = useRouter();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        setSidebarOpen(prev => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        router.push('/projects/new');
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [router]);

  return (
    <div className="gradient-bg flex min-h-screen">
      <AppSidebar collapsed={!sidebarOpen} />
      <main className="flex-1 pb-16 md:pb-0">{children}</main>
      <AppBottomBar />
      <CommandPalette />
    </div>
  );
}
