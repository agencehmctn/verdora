// src/app/[locale]/jardin/page.jsx
import GardenView from "@/components/GardenView";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale, namespace: "Garden" });
  return { title: t("title"), description: t("description") };
}

export default function GardenPage() {
  return <GardenView />;
}