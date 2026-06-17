// components/PlantQuiz.jsx
"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, RotateCcw } from "lucide-react";
import Reveal from "@/components/Reveal";
import { plants } from "@/lib/collection";
import { Link } from "@/i18n/navigation";

const STEPS = [
  {
    key: "light",
    options: ["low", "medium", "high"],
  },
  {
    key: "watering",
    options: ["low", "medium", "high"],
  },
  {
    key: "care",
    options: ["easy", "moderate", "expert"],
  },
];

export default function PlantQuiz() {
  const t = useTranslations("Quiz");
  const tf = useTranslations("Filter");

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});

  const current = STEPS[step];
  const isResult = step >= STEPS.length;

  const matches = useMemo(() => {
    return plants.filter((p) => {
      if (answers.light && p.light.level !== answers.light) return false;
      if (answers.watering && p.watering.level !== answers.watering)
        return false;
      if (answers.care && p.care.level !== answers.care) return false;
      return true;
    });
  }, [answers]);

  const choose = (value) => {
    setAnswers((prev) => ({ ...prev, [current.key]: value }));
    setStep((s) => s + 1);
  };

  const reset = () => {
    setAnswers({});
    setStep(0);
  };

  // Lien vers la collection avec les filtres choisis
  const buildHref = () => {
    const params = new URLSearchParams();
    if (answers.light) params.set("light", answers.light);
    if (answers.watering) params.set("watering", answers.watering);
    if (answers.care) params.set("care", answers.care);
    const qs = params.toString();
    return qs ? `/collection?${qs}` : "/collection";
  };

  return (
    <section className="py-28 md:py-36 bg-surface-container-low">
      <div className="px-6 md:px-margin-desktop max-w-3xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="font-label-sm text-[11px] uppercase tracking-[0.28em] text-secondary">
            {t("eyebrow")}
          </span>
          <h2 className="font-display-lg text-[1.875rem] md:text-[2.25rem] font-light tracking-[-0.01em] text-primary mt-4">
            {t("title")}
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="bg-background p-8 md:p-12 shadow-sm">
            {!isResult ? (
              <>
                {/* Progression */}
                <div className="flex items-center justify-center gap-2 mb-10">
                  {STEPS.map((s, i) => (
                    <span
                      key={s.key}
                      className={`h-1 w-10 rounded-full transition-colors duration-400 ${
                        i <= step ? "bg-on-tertiary-container" : "bg-outline-variant"
                      }`}
                    />
                  ))}
                </div>

                <p className="text-center font-label-sm text-[11px] uppercase tracking-[0.22em] text-on-surface-variant mb-3">
                  {t("stepLabel", { current: step + 1, total: STEPS.length })}
                </p>
                <h3 className="text-center font-headline-md text-[1.5rem] font-light text-primary mb-10">
                  {t(`questions.${current.key}`)}
                </h3>

                <div className="grid gap-4">
                  {current.options.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => choose(value)}
                      className="group flex items-center justify-between px-6 py-4 border border-outline-variant text-left hover:border-on-tertiary-container hover:bg-surface-container-low transition-all"
                    >
                      <span className="font-body-md text-body-md text-primary">
                        {tf(`level.${value}`)}
                      </span>
                      <ArrowRight
                        size={18}
                        className="text-on-surface-variant group-hover:text-on-tertiary-container transition-colors rtl:rotate-180"
                      />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              /* Résultat */
              <div className="text-center">
                <h3 className="font-headline-md text-[1.5rem] font-light text-primary mb-3">
                  {matches.length > 0
                    ? t("resultTitle", { count: matches.length })
                    : t("resultEmpty")}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-8 max-w-md mx-auto">
                  {matches.length > 0 ? t("resultText") : t("resultEmptyText")}
                </p>

                <div className="flex justify-center gap-4 flex-wrap">
                  {matches.length > 0 && (
                    <Link
                      href={buildHref()}
                      className="px-9 py-3.5 bg-on-tertiary-container text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:brightness-110 transition-all shadow-md"
                    >
                      {t("seeResults")}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center gap-2 px-9 py-3.5 border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.18em] hover:bg-surface-container-low transition-all"
                  >
                    <RotateCcw size={14} />
                    {t("restart")}
                  </button>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}