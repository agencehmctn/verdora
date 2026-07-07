// src/app/[locale]/marketplace/[id]/page.jsx
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NurseryDetail from "@/components/NurseryDetail";
import { getNurseryById } from "@/lib/nurseries-data";
import { getTranslations } from "next-intl/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale, id } = await params;
  const nursery = await getNurseryById(id);

  if (!nursery) {
    const t = await getTranslations({ locale, namespace: "Metadata" });
    return { title: t("marketplace") };
  }

  return {
    title: nursery.name,
    description:
      nursery.description ||
      `${nursery.name}${nursery.city ? ` à ${nursery.city}` : ""} — pépinière sur Verdora.`,
    alternates: {
      canonical: `/${locale}/marketplace/${id}`,
      languages: {
        fr: `/fr/marketplace/${id}`,
        ar: `/ar/marketplace/${id}`,
        en: `/en/marketplace/${id}`,
      },
    },
    openGraph: {
      title: `${nursery.name} — Verdora`,
      description: nursery.description || undefined,
      type: "website",
    },
  };
}

export default async function NurseryPage({ params }) {
  const { id } = await params;
  const nursery = await getNurseryById(id);

  // Fiche inexistante ou non publiée → 404 (elle ne doit pas être
  // accessible en direct par son URL tant qu'elle n'est pas publiée).
  if (!nursery) notFound();

  return (
    <>
      <Navbar />
      <main>
        <NurseryDetail nursery={nursery} />
      </main>
      <Footer />
    </>
  );
}