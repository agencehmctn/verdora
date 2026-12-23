// src/app/[locale]/confidentialite/page.jsx
// Page Politique de confidentialité — Verdora.
// Contenu structuré via i18n (namespace "Privacy").

import { getTranslations } from "next-intl/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { setRequestLocale } from "next-intl/server";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Privacy" });
  return {
    title: t("title"),
    description: t("intro"),
  };
}

export default async function PrivacyPage({ params }) {
  setRequestLocale((await params).locale);

  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Privacy" });

  // Sections : chaque clé pointe vers un titre + un corps de texte.
  const sections = [
    "collect",
    "use",
    "cookies",
    "sharing",
    "rights",
    "security",
    "contact",
  ];

  return (
    <>
      <Navbar />
      <main className="pt-32 pb-28 bg-background min-h-screen">
        <div className="max-w-3xl mx-auto px-6 md:px-margin-desktop">
          {/* En-tête */}
          <header className="mb-16">
            <p className="font-label-sm text-[11px] uppercase tracking-[0.28em] text-secondary mb-4">
              {t("eyebrow")}
            </p>
            <h1 className="font-display-lg text-[2rem] md:text-[2.75rem] font-light tracking-[-0.02em] text-primary leading-tight">
              {t("title")}
            </h1>
            <div className="w-12 h-px bg-on-tertiary-container mt-8 mb-8" />
            <p className="font-body-md text-on-surface-variant leading-relaxed">
              {t("intro")}
            </p>
            <p className="font-label-sm text-[11px] uppercase tracking-[0.14em] text-on-surface-variant/70 mt-6">
              {t("lastUpdated")}
            </p>
          </header>

          {/* Sections */}
          <div className="space-y-12">
            {sections.map((key) => (
              <section key={key}>
                <h2 className="font-headline-md text-[1.25rem] font-light text-primary mb-4 flex items-center gap-3">
                  <span className="h-px w-4 bg-on-tertiary-container/50" />
                  {t(`sections.${key}.title`)}
                </h2>
                <p className="font-body-md text-on-surface-variant leading-relaxed whitespace-pre-line">
                  {t(`sections.${key}.body`)}
                </p>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}