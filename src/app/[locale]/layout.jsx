import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { CartProvider } from "@/context/CartContext";
import AuthProvider from "@/app/providers";
import "../globals.css";
import { Fraunces, Inter, Amiri, IBM_Plex_Sans_Arabic } from "next/font/google";
import CookieConsent from "@/components/CookieConsent";
import AnalyticsLoader from "@/components/AnalyticsLoader";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-display-ar",
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-body-ar",
  display: "swap",
});

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    metadataBase: new URL("https://verdora.com"), // ton vrai domaine
    title: {
      template: "%s — Verdora",
      default: t("home"),
    },
    description: t("description"),
    alternates: {
      canonical: `/${locale}`,
      languages: {
        fr: "/fr",
        ar: "/ar",
      },
    },
    openGraph: {
      title: t("home"),
      description: t("description"),
      url: `https://verdora.com/${locale}`,
      siteName: "Verdora",
      locale: locale === "ar" ? "ar_SA" : "fr_FR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("home"),
      description: t("description"),
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children, params }) {
  const { locale } = await params;

  if (!routing.locales.includes(locale)) {
    notFound();
  }

  const messages = await getMessages();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      className={`scroll-smooth ${fraunces.variable} ${inter.variable} ${amiri.variable} ${plexArabic.variable}`}
    >
      <body className="bg-background text-on-surface font-body-md selection:bg-on-tertiary-container selection:text-white">
        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
            <FavoritesProvider>
              <CartProvider>{children}</CartProvider>
            </FavoritesProvider>
          </AuthProvider>
          <CookieConsent />
          <AnalyticsLoader gaId="G-DKEJT4E310" />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}