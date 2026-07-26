/* eslint-disable @next/next/no-img-element */
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { CartProvider } from "@/context/CartContext";
import AuthProvider from "@/app/providers";
import "../globals.css";
import { Fraunces, Inter, Nunito_Sans, Tajawal } from "next/font/google";
import CookieConsent from "@/components/CookieConsent";
import AnalyticsLoader from "@/components/AnalyticsLoader";
import Script from "next/script";

/* ── Latin : titres display ── */
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

/* ── Latin : UI / corps ── */
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

/* ── Latin : sous-titres ── */
const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-subtitle",
  display: "swap",
});

/* ── Arabe ── */
const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-ar",
  display: "swap",
});

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: "Metadata",
  });

  return {
    metadataBase: new URL("https://verdora.tn"),

    title: {
      default: "Verdora",
      template: "%s | Verdora",
    },

    description: t("description"),

    keywords: [
      "Verdora",
      "plantes",
      "plantes Tunisie",
      "pépinière Tunisie",
      "jardinage",
      "plantes d'intérieur",
      "plantes d'extérieur",
      "succulentes",
      "cactus",
      "plantes tropicales",
      "entretien des plantes",
      "arrosage",
      "maladies des plantes",
      "assistant plantes",
      "assistant IA plantes",
      "encyclopédie des plantes",
      "guide plantes",
      "plant care",
      "indoor plants",
      "outdoor plants",
    ],

    applicationName: "Verdora",

    authors: [
      {
        name: "Verdora",
        url: "https://verdora.tn",
      },
    ],

    creator: "Verdora",
    publisher: "Verdora",

    robots: {
      index: true,
      follow: true,
      nocache: false,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },

    alternates: {
      canonical: `https://verdora.tn/${locale}`,
      languages: {
        fr: "https://verdora.tn/fr",
        ar: "https://verdora.tn/ar",
        en: "https://verdora.tn/en",
      },
    },

    openGraph: {
      title: t("home"),
      description: t("description"),
      url: `https://verdora.tn/${locale}`,
      siteName: "Verdora",
      locale: locale === "ar" ? "ar_SA" : locale === "en" ? "en_US" : "fr_FR",
      type: "website",

      images: [
        {
          url: "https://verdora.tn/og-image.png",
          width: 1200,
          height: 630,
          alt: "Verdora",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: t("home"),
      description: t("description"),
      images: ["https://verdora.tn/og-image.png"],
    },

    icons: {
      icon: "/icon192.png",
      shortcut: "/icon.png",
      apple: "/icon192.png",
    },

    category: "Plants",
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({
    locale,
  }));
}

export default async function RootLayout({
  children,
  params,
}) {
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
      className={`scroll-smooth ${fraunces.variable} ${inter.variable} ${nunitoSans.variable} ${tajawal.variable}`}
    >
      <body className="bg-background text-on-surface font-body-md selection:bg-on-tertiary-container selection:text-white">
        {/* Meta Pixel Code */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${process.env.NEXT_PUBLIC_META_PIXEL_ID}');
            fbq('track', 'PageView');
          `}
        </Script>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src={`https://www.facebook.com/tr?id=${process.env.NEXT_PUBLIC_META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>

        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
            <FavoritesProvider>
              <CartProvider>{children}</CartProvider>
            </FavoritesProvider>
          </AuthProvider>

          <CookieConsent />
         <AnalyticsLoader gaId="G-DKEJT4E310" metaPixelId={process.env.NEXT_PUBLIC_META_PIXEL_ID} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}