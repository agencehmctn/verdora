// src/app/[locale]/jardin/page.jsx
import GardenView from "@/components/GardenView";
import { getTranslations } from "next-intl/server";
import { setRequestLocale } from "next-intl/server";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale, namespace: "Garden" });
  return { title: t("title"), description: t("description") };
}

export default async function GardenPage({ params }) {
  setRequestLocale((await params).locale);

  return <GardenView />;
}