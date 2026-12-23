// Page serveur : la frontière Suspense encadre le composant client
// qui utilise useSearchParams() pour lire callbackUrl.

import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import LoginClient from "./LoginClient";

function LoginFallback() {
  return (
    <main
      className="min-h-screen flex items-center justify-center px-6 py-28 bg-background"
      role="status"
      aria-live="polite"
    >
      <p className="text-sm text-on-surface-variant">Chargement...</p>
    </main>
  );
}

export default async function LoginPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginClient />
    </Suspense>
  );
}
