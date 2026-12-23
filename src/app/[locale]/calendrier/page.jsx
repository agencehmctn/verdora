// src/app/[locale]/calendrier/page.jsx
import PlantingCalendarView from "@/components/PlantingCalendarView";
import { getTranslations } from "next-intl/server";
import { setRequestLocale } from "next-intl/server";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale, namespace: "Calendar" });
  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function CalendarPage({ params }) {
  setRequestLocale((await params).locale);

  return <PlantingCalendarView initialZone="littoral" />;
}