import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { CookieConsent } from '@/components/cookie-consent';
import { AppAuthProvider } from '@/providers/auth-provider';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Projex',
  description: 'AI-powered project documentation and prompt generation',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${inter.variable} font-sans antialiased`}>
        <AppAuthProvider>
          {children}
          <CookieConsent />
        </AppAuthProvider>
      </body>
    </html>
  );
}
