// components/CareTeaser.jsx
"use client";

import { useTranslations } from "next-intl";
import { Sun, Droplets, Sprout } from "lucide-react";
import Reveal from "@/components/Reveal";
import { Link } from "@/i18n/navigation";

const TIPS = [
  { key: "light", Icon: Sun },
  { key: "watering", Icon: Droplets },
  { key: "soil", Icon: Sprout },
];

export default function CareTeaser() {
  const t = useTranslations("Care");

  return (
    <section className="py-28 md:py-36 bg-background">
      <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
        <Reveal className="text-center mb-16 max-w-2xl mx-auto">
          <span className="font-label-sm text-[11px] uppercase tracking-[0.28em] text-secondary">
            {t("eyebrow")}
          </span>
          <h2 className="font-display-lg text-[1.875rem] md:text-[2.25rem] font-light tracking-[-0.01em] text-primary mt-4">
            {t("essentialsTitle")}
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-14">
          {TIPS.map(({ key, Icon }, i) => (
            <Reveal key={key} delay={i * 0.1}>
              <div className="bg-surface-container-low p-8 h-full">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-container text-on-tertiary-container mb-6">
                  <Icon size={20} />
                </span>
                <h3 className="font-headline-md text-[1.25rem] font-light text-primary mb-3">
                  {t(`tips.${key}.title`)}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  {t(`tips.${key}.body`)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal variant="fade" className="text-center">
          <Link
            href="/care"
            className="inline-block px-9 py-3.5 bg-on-tertiary-container text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:brightness-110 transition-all shadow-md"
          >
            {t("ctaButton")}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}