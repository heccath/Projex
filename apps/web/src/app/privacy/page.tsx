import Link from 'next/link';

export const metadata = {
  title: 'Politique de confidentialité - Projex',
};

export default function PrivacyPolicyPage() {
  const lastUpdated = '11 février 2026';

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <nav className="mb-8">
        <Link href="/" className="text-sm text-indigo-600 transition-colors hover:text-indigo-800">
          &larr; Retour
        </Link>
      </nav>

      <h1 className="mb-2 text-3xl font-bold text-slate-900">Politique de confidentialité</h1>
      <p className="mb-8 text-sm text-slate-500">Dernière mise à jour : {lastUpdated}</p>

      <div className="prose prose-slate max-w-none">
        <h2>1. Données collectées</h2>
        <p>Projex collecte les données suivantes dans le cadre de son fonctionnement :</p>
        <ul>
          <li>
            <strong>Données de compte</strong> : nom, adresse email, mot de passe hashé (ou
            identifiant OAuth pour les connexions via Google)
          </li>
          <li>
            <strong>Données de projet</strong> : noms, descriptions, documentation générée, prompts
            IA
          </li>
          <li>
            <strong>Données d&apos;utilisation</strong> : consommation de tokens IA, horodatages
            d&apos;accès
          </li>
          <li>
            <strong>Clés API</strong> : stockées de manière chiffrée (AES-256-GCM), jamais
            accessibles en clair
          </li>
        </ul>

        <h2>2. Finalités de traitement</h2>
        <p>Vos données sont utilisées pour :</p>
        <ul>
          <li>Fournir et améliorer le service Projex</li>
          <li>Gérer votre compte et vos préférences</li>
          <li>Générer de la documentation et des prompts via l&apos;IA</li>
          <li>Suivre et appliquer les quotas d&apos;utilisation</li>
          <li>Communiquer avec vous (emails transactionnels uniquement)</li>
        </ul>

        <h2>3. Durée de conservation</h2>
        <ul>
          <li>
            <strong>Données de compte</strong> : conservées tant que votre compte est actif, puis 30
            jours après une demande de suppression
          </li>
          <li>
            <strong>Données de projet</strong> : conservées tant que le projet existe (soft-delete
            réversible)
          </li>
          <li>
            <strong>Historique d&apos;utilisation</strong> : conservé 12 mois à des fins de suivi
          </li>
        </ul>

        <h2>4. Vos droits RGPD</h2>
        <p>
          Conformément au Règlement Général sur la Protection des Données (RGPD), vous disposez des
          droits suivants :
        </p>
        <ul>
          <li>
            <strong>Droit d&apos;accès</strong> : consultez vos données depuis Paramètres &gt;
            Confidentialité
          </li>
          <li>
            <strong>Droit de portabilité</strong> : exportez vos données au format JSON via le
            bouton &quot;Télécharger mes données&quot;
          </li>
          <li>
            <strong>Droit à l&apos;effacement</strong> : demandez la suppression de votre compte
            depuis Paramètres &gt; Confidentialité
          </li>
          <li>
            <strong>Droit de rectification</strong> : modifiez vos informations depuis Paramètres
            &gt; Profil
          </li>
        </ul>

        <h2>5. Sécurité</h2>
        <ul>
          <li>Mots de passe hashés avec bcrypt (12 rounds)</li>
          <li>Clés API chiffrées AES-256-GCM</li>
          <li>Communications HTTPS uniquement</li>
          <li>Tokens JWT avec expiration courte (15 min)</li>
          <li>
            Les champs sensibles (passwordHash, encryptedKey, refreshToken) ne sont jamais exposés
            dans les réponses API
          </li>
        </ul>

        <h2>6. Cookies</h2>
        <p>
          Projex utilise des cookies strictement nécessaires au fonctionnement du service
          (authentification, préférences). Des cookies analytiques (Vercel Analytics) peuvent être
          utilisés avec votre consentement.
        </p>

        <h2>7. Contact DPO</h2>
        <p>
          Pour toute question relative à vos données personnelles, contactez notre Délégué à la
          Protection des Données : <strong>dpo@projex.app</strong>
        </p>
      </div>
    </div>
  );
}
