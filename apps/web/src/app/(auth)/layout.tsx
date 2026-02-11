import Link from 'next/link';

function LogoIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="white" fillOpacity="0.15" />
      <path
        d="M8 12l8-5 8 5v10l-8 5-8-5V12z"
        stroke="white"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M16 7v20M8 12l8 5 8-5M8 22l8-5 8 5"
        stroke="white"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FeatureItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <svg
        className="mt-0.5 h-5 w-5 shrink-0 text-indigo-200"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
      <span className="text-sm text-indigo-100">{children}</span>
    </li>
  );
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* Left panel — branding */}
      <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        {/* Decorative shapes */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -right-32 -bottom-32 h-[500px] w-[500px] rounded-full bg-white/5" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5" />

        <div className="relative">
          <Link href="/" className="flex items-center gap-3">
            <LogoIcon />
            <span className="text-xl font-bold text-white">Projex</span>
          </Link>
        </div>

        <div className="relative space-y-6">
          <h1 className="text-3xl leading-tight font-bold text-white">
            Générez votre documentation projet avec l&apos;IA
          </h1>
          <p className="text-base leading-relaxed text-indigo-200">
            Transformez vos idées en documentation structurée, PRDs, spécifications techniques et
            prompts contextuels.
          </p>
          <ul className="space-y-3">
            <FeatureItem>Génération automatique de documents</FeatureItem>
            <FeatureItem>Prompts IA contextualisés</FeatureItem>
            <FeatureItem>Collaboration d&apos;équipe en temps réel</FeatureItem>
            <FeatureItem>Export et intégration flexibles</FeatureItem>
          </ul>
        </div>

        <p className="relative text-xs text-indigo-300">
          &copy; 2026 Projex. Tous droits réservés.
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex w-full flex-col bg-slate-50 lg:w-1/2">
        {/* Mobile header */}
        <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-6 py-4 lg:hidden">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="#4F46E5" />
            <path
              d="M8 12l8-5 8 5v10l-8 5-8-5V12z"
              stroke="white"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M16 7v20M8 12l8 5 8-5M8 22l8-5 8 5"
              stroke="white"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-lg font-bold text-slate-900">Projex</span>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
