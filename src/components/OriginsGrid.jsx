// components/OriginsGrid.jsx
"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import Reveal from "@/components/Reveal";
import { plants } from "@/lib/collection";
import { Link } from "@/i18n/navigation";

// Origines mises en avant (tu peux réordonner / en retirer)
const FEATURED_ORIGINS = [
  "madagascar",
  "mediterranean",
  "australia",
  "south-america",
  "southeast-asia",
  "south-africa",
];

export default function OriginsGrid() {
  const t = useTranslations("Home");
  const tc = useTranslations("Card");

  // Une plante représentative par origine (la première trouvée)
  const cards = FEATURED_ORIGINS.map((origin) => {
    const plant = plants.find((p) => p.origin === origin);
    return plant ? { origin, plant } : null;
  }).filter(Boolean);

  return (
    <section className="py-28 md:py-36 bg-surface-container-low">
      <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
        <Reveal className="text-center mb-16">
          <span className="font-label-sm text-[11px] uppercase tracking-[0.28em] text-secondary">
            {t("originsEyebrow")}
          </span>
          <h2 className="font-display-lg text-[1.875rem] md:text-[2.25rem] font-light tracking-[-0.01em] text-primary mt-4">
            {t("originsTitle")}
          </h2>
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-gutter">
          {cards.map(({ origin, plant }, i) => (
            <Reveal key={origin} delay={i * 0.08}>
              <Link
                href={`/collection?origin=${origin}`}
                className="group block relative h-[260px] md:h-[320px] overflow-hidden"
              >
                <Image
                  src={`/images/${plant.image}.webp`}
                  alt={tc("origins." + origin)}
                  fill
                  sizes="(min-width: 768px) 33vw, 50vw"
                  className="object-cover brightness-[0.8] transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-6 left-5 right-5">
                  <h3 className="font-headline-md text-[1.25rem] md:text-[1.5rem] font-light text-white">
                    {tc("origins." + origin)}
                  </h3>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}