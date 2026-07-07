"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { useCookieConsent } from "@/hooks/useCookieConsent";

export default function AnalyticsLoader({ gaId }) {
  const { consent } = useCookieConsent();
  if (!gaId || !consent?.analytics) return null;
  return <GoogleAnalytics gaId={gaId} />;
}