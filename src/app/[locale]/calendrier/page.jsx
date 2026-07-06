// src/app/[locale]/calendrier/page.jsx
import PlantingCalendarView from "@/components/PlantingCalendarView";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params: { locale } }) {
  const t = await getTranslations({ locale, namespace: "Calendar" });
  return {
    title: t("title"),
    description: t("description"),
  };
}

export default function CalendarPage() {
  return <PlantingCalendarView initialZone="littoral" />;
}