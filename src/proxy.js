// src/proxy.js
// Next.js 16+ (ex-middleware). Deux rôles combinés :
//   1) next-intl : routage des langues (fr/ar/en).
//   2) garde légère de /dashboard : si aucun cookie de session NextAuth
//      n'est présent, on redirige vers /login AVANT de rendre la page.
//
// Important (Next.js 16) : le proxy tourne sur Node.js et doit rester
// LÉGER. On ne fait ici qu'une vérification "optimiste" — la présence
// du cookie — pas la validation complète du token. La vraie vérification
// (session valide + rôle) se fait dans la page /dashboard côté serveur.

import createMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

const locales = routing.locales;
const localePrefixRe = new RegExp(`^/(${locales.join("|")})(?=/|$)`);

// Retire le préfixe de langue : /fr/dashboard -> /dashboard ; /fr -> /
function stripLocale(pathname) {
  const stripped = pathname.replace(localePrefixRe, "");
  return stripped === "" ? "/" : stripped;
}

// Le chemin (sans langue) vise-t-il /dashboard ?
function isDashboardPath(pathname) {
  const p = stripLocale(pathname);
  return p === "/dashboard" || p.startsWith("/dashboard/");
}

// Cookie de session NextAuth (HTTP local vs HTTPS prod).
function hasSessionCookie(req) {
  return (
    req.cookies.has("next-auth.session-token") ||
    req.cookies.has("__Secure-next-auth.session-token")
  );
}

export default function proxy(req) {
  const { pathname } = req.nextUrl;

  if (isDashboardPath(pathname) && !hasSessionCookie(req)) {
    const localeMatch = pathname.match(localePrefixRe);
    const locale = localeMatch ? localeMatch[1] : routing.defaultLocale;

    const url = req.nextUrl.clone();
    url.pathname = `/${locale}/login`;
    // IMPORTANT : le callbackUrl ne doit PAS contenir le préfixe de langue,
    // car le Link/router next-intl le rajoute après login. Sinon -> /fr/fr/...
    url.searchParams.set("callbackUrl", stripLocale(pathname));
    return NextResponse.redirect(url);
  }

  return intlMiddleware(req);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};