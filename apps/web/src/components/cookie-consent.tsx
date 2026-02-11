'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@repo/ui';

const COOKIE_CONSENT_KEY = 'projex-cookie-consent';

type ConsentValue = 'accepted' | 'refused' | null;

export function CookieConsent() {
  const [consent, setConsent] = useState<ConsentValue>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!stored) {
      setVisible(true);
    } else {
      setConsent(stored as ConsentValue);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
    setConsent('accepted');
    setVisible(false);
  };

  const handleRefuse = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'refused');
    setConsent('refused');
    setVisible(false);
  };

  if (!visible || consent) return null;

  return (
    <div className="fixed right-0 bottom-0 left-0 z-50 border-t border-slate-200 bg-white px-6 py-4 shadow-lg">
      <div className="mx-auto flex max-w-4xl flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          Nous utilisons des cookies pour améliorer votre expérience.{' '}
          <Link href="/privacy" className="font-medium text-indigo-600 hover:underline">
            En savoir plus
          </Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <Button variant="ghost" size="sm" onClick={handleRefuse}>
            Refuser tout
          </Button>
          <Button size="sm" onClick={handleAccept}>
            Accepter tout
          </Button>
        </div>
      </div>
    </div>
  );
}
