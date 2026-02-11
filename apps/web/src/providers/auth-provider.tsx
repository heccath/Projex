'use client';

import { AuthProvider } from '@repo/auth';
import type { AuthConfig } from '@repo/auth';
import { ToastProvider } from '@repo/ui';

const authConfig: AuthConfig = {
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1') + '/auth',
  tokenStorage: 'cookie',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  },
  providers: {
    google: {
      clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '',
      redirectUri:
        (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000') + '/auth/callback/google',
    },
  },
  autoRefresh: true,
  refreshThreshold: 300,
};

export function AppAuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider config={authConfig}>
      <ToastProvider>{children}</ToastProvider>
    </AuthProvider>
  );
}
