"use client";

import { useRef, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Leaf, AlertCircle, Sparkles, RotateCcw, ArrowRight } from "lucide-react";
import { products } from "@/lib/collection";
import {
  problemFlow,
  recommendFlow,
  recommendPlants,
} from "@/lib/diagnose";

// ── Glyphe de feuille réutilisé comme motif signature ────────
// (rail vertical pendant le parcours, divider horizontal dans l'en-tête)
function LeafGlyph({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2C7 3 3 7 3 13c0 4.4 3.4 8 8 8.9V22h1v-.1c.6-.1 1.1-.3 1.6-.5C18.8 20 21 16 21 12c0-1.7-.4-3.2-1.1-4.6C17.8 4.3 15.1 2.5 12 2z" />
    </svg>
  );
}

// ── Rail de croissance ────────────────────────────────────────
// Le parcours de questions est visualisé comme une tige qui pousse :
// une feuille par question répondue, la feuille active en surbrillance,
// et à la fin, la tige "fleurit" pour marquer le résultat.
function GrowthRail({ stepIndex, hasCurrent, hasResult, tone }) {
  const nodes = [];
  for (let i = 0; i < stepIndex; i++) nodes.push("done");
  if (hasCurrent) nodes.push("active");
  if (hasResult) nodes.push("bloom");
  if (nodes.length === 0) return null;

  const activeTone =
    tone === "problem" ? "bg-on-tertiary-container" : "bg-secondary";

  return (
    <div className="hidden md:flex flex-col items-center w-12 shrink-0 pt-1">
      {nodes.map((state, i) => (
        <div key={i} className="flex flex-col items-center">
          <span
            className={`flex items-center justify-center w-8 h-8 rounded-full transition-all duration-500 ${
              state === "done"
                ? "bg-secondary-container text-secondary"
                : state === "active"
                ? `${activeTone} text-white scale-110 shadow-md`
                : "bg-tertiary-fixed text-on-tertiary-container"
            }`}
          >
            <LeafGlyph
              className={`w-3.5 h-3.5 transition-transform duration-500 ${
                state === "bloom" ? "rotate-[20deg] scale-125" : ""
              }`}
            />
          </span>
          {i < nodes.length - 1 && (
            <span className="w-px h-9 bg-outline-variant/50 my-0.5" />
          )}
        </div>
      ))}
    </div>
  );
}

// Assistant d'entretien — diagnostic guidé par questions/réponses.
// Mode "problem" : trouver ce qui ne va pas. Mode "recommend" : choisir.
// Les messages (y compris darija en AR) viennent du namespace "Diagnose".
export default function PlantDoctor() {
  const t = useTranslations("Diagnose");
  const locale = useLocale();

  // mode: null (choix initial) | "problem" | "recommend"
  const [mode, setMode] = useState(null);
  const [questionId, setQuestionId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null); // issue id OU "reco"
  const [stepIndex, setStepIndex] = useState(0); // questions déjà répondues
  const sectionRef = useRef(null);

  // Remonte la vue en haut de la section (pas de la page entière) à
  // chaque changement d'étape, pour que le nouveau contenu soit visible
  // sans que l'utilisateur ait à scroller manuellement.
  const scrollToTop = () => {
    if (sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const reset = () => {
    setMode(null);
    setQuestionId(null);
    setAnswers({});
    setResult(null);
    setStepIndex(0);
    scrollToTop();
  };

  const startMode = (m) => {
    setMode(m);
    setAnswers({});
    setResult(null);
    setStepIndex(0);
    setQuestionId(m === "problem" ? problemFlow.start : recommendFlow.start);
    scrollToTop();
  };

  // ── Parcours PROBLÈME ──────────────────────────────────────
  const handleProblemAnswer = (option) => {
    setStepIndex((s) => s + 1);
    if (option.result) {
      setResult(option.result);
      setQuestionId(null);
    } else if (option.next) {
      setQuestionId(option.next);
    }
    scrollToTop();
  };

  // ── Parcours RECO ──────────────────────────────────────────
  const handleRecommendAnswer = (question, option) => {
    const nextAnswers = { ...answers, [question.criterion]: option.value };
    setAnswers(nextAnswers);
    setStepIndex((s) => s + 1);
    if (question.next) {
      setQuestionId(question.next);
    } else {
      setResult("reco");
      setQuestionId(null);
    }
    scrollToTop();
  };

  const currentQuestion =
    mode === "problem"
      ? problemFlow.questions[questionId]
      : mode === "recommend"
      ? recommendFlow.questions[questionId]
      : null;

  // Plantes recommandées (calculées à l'affichage du résultat)
  const recommended =
    result === "reco" ? recommendPlants(products, answers) : [];

  return (
    <section ref={sectionRef} className="py-24 md:py-32 bg-surface-container-low scroll-mt-24">
      <div className="px-6 md:px-margin-desktop max-w-4xl mx-auto">
        {/* En-tête */}
        <div className="max-w-2xl mx-auto text-center mb-14 md:mb-20">
          <span className="inline-flex items-center gap-2 font-label-sm text-[11px] uppercase tracking-[0.32em] text-secondary">
            <Leaf size={14} className="text-on-tertiary-container" />
            {t("eyebrow")}
          </span>
          <h2 className="font-display-lg text-[1.9rem] md:text-[2.75rem] leading-[1.08] tracking-[-0.01em] text-primary mt-5">
            {t("title")}
          </h2>
          <p className="text-on-surface-variant mt-5 leading-relaxed">
            {t("subtitle")}
          </p>
          <div className="flex items-center justify-center gap-2.5 mt-9 text-secondary">
            <span className="h-px w-10 bg-outline-variant" />
            <LeafGlyph className="w-3 h-3" />
            <span className="h-px w-10 bg-outline-variant" />
          </div>
        </div>

        {/* ── Écran de choix initial ── */}
        {!mode && (
          <div className="max-w-3xl mx-auto grid sm:grid-cols-2 gap-5 md:gap-6">
            <button
              type="button"
              onClick={() => startMode("problem")}
              className="group relative text-start p-8 md:p-9 bg-tertiary-fixed/20 border border-tertiary-fixed hover:border-on-tertiary-container rounded-[28px] hover:shadow-xl transition-all overflow-hidden"
            >
              <AlertCircle
                size={150}
                strokeWidth={1}
                className="absolute -right-8 -top-8 text-on-tertiary-container opacity-[0.07] group-hover:opacity-[0.12] group-hover:rotate-6 transition-all duration-500"
              />
              <span className="relative inline-flex items-center gap-1.5 font-label-sm text-[10px] uppercase tracking-[0.2em] text-on-tertiary-container">
                <AlertCircle size={14} />
                {t("problemStep")}
              </span>
              <h3 className="relative font-headline-lg text-2xl text-primary mt-4 mb-2 leading-snug">
                {t("modeProblemTitle")}
              </h3>
              <p className="relative text-sm text-on-surface-variant leading-relaxed max-w-[88%]">
                {t("modeProblemDesc")}
              </p>
              <span className="relative inline-flex items-center gap-1.5 mt-7 text-[11px] uppercase tracking-[0.18em] text-primary font-medium">
                {t("start")}
                <ArrowRight
                  size={14}
                  className="rtl:rotate-180 group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5 transition-transform"
                />
              </span>
            </button>

            <button
              type="button"
              onClick={() => startMode("recommend")}
              className="group relative text-start p-8 md:p-9 bg-secondary-fixed/25 border border-secondary-fixed hover:border-secondary rounded-[28px] hover:shadow-xl transition-all overflow-hidden"
            >
              <Sparkles
                size={150}
                strokeWidth={1}
                className="absolute -right-8 -top-8 text-secondary opacity-[0.07] group-hover:opacity-[0.12] group-hover:rotate-6 transition-all duration-500"
              />
              <span className="relative inline-flex items-center gap-1.5 font-label-sm text-[10px] uppercase tracking-[0.2em] text-secondary">
                <Sparkles size={14} />
                {t("recommendStep")}
              </span>
              <h3 className="relative font-headline-lg text-2xl text-primary mt-4 mb-2 leading-snug">
                {t("modeRecommendTitle")}
              </h3>
              <p className="relative text-sm text-on-surface-variant leading-relaxed max-w-[88%]">
                {t("modeRecommendDesc")}
              </p>
              <span className="relative inline-flex items-center gap-1.5 mt-7 text-[11px] uppercase tracking-[0.18em] text-primary font-medium">
                {t("start")}
                <ArrowRight
                  size={14}
                  className="rtl:rotate-180 group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5 transition-transform"
                />
              </span>
            </button>
          </div>
        )}

        {/* ── Question en cours ── */}
        {currentQuestion && !result && (
          <div className="flex gap-3 md:gap-5">
            <GrowthRail
              stepIndex={stepIndex}
              hasCurrent
              hasResult={false}
              tone={mode}
            />
            <div className="flex-1 bg-white border border-outline-variant/40 rounded-[28px] p-7 md:p-10">
              <p className="font-label-sm text-[10px] uppercase tracking-[0.22em] text-secondary mb-3">
                {mode === "problem" ? t("problemStep") : t("recommendStep")}
              </p>
              <h3 className="font-headline-lg text-xl md:text-2xl text-primary mb-8 leading-snug max-w-lg">
                {t(`q.${currentQuestion.id}`)}
              </h3>

              <div className="flex flex-col gap-2.5">
                {currentQuestion.options.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() =>
                      mode === "problem"
                        ? handleProblemAnswer(option)
                        : handleRecommendAnswer(currentQuestion, option)
                    }
                    className="group relative flex items-center justify-between gap-4 pl-6 pr-5 py-4 text-start bg-surface-container-low rounded-2xl overflow-hidden transition-all hover:bg-white hover:shadow-md"
                  >
                    <span className="absolute left-0 top-0 bottom-0 w-0 group-hover:w-1.5 bg-on-tertiary-container transition-all duration-300" />
                    <span className="text-sm md:text-base text-primary">
                      {t(`a.${currentQuestion.id}.${option.id}`)}
                    </span>
                    <ArrowRight
                      size={16}
                      className="shrink-0 opacity-0 group-hover:opacity-100 text-on-tertiary-container rtl:rotate-180 transition-opacity"
                    />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 mt-8 text-[11px] uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary transition-colors"
              >
                <RotateCcw size={13} />
                {t("restart")}
              </button>
            </div>
          </div>
        )}

        {/* ── Résultat : diagnostic d'un problème ── */}
        {result && result !== "reco" && (
          <div className="flex gap-3 md:gap-5">
            <GrowthRail
              stepIndex={stepIndex}
              hasCurrent={false}
              hasResult
              tone={mode}
            />
            <div className="flex-1 bg-white border border-outline-variant/40 rounded-[28px] p-7 md:p-10">
              <span className="inline-flex items-center gap-2 font-label-sm text-[10px] uppercase tracking-[0.22em] text-on-tertiary-container">
                <AlertCircle size={14} />
                {t("resultProblemLabel")}
              </span>
              <h3 className="font-headline-lg text-2xl text-primary mt-3 mb-2">
                {t(`issue.${result}.title`)}
              </h3>

              <div className="divide-y divide-dashed divide-outline-variant/60">
                <div className="py-5 first:pt-4">
                  <p className="font-label-sm text-[10px] uppercase tracking-[0.2em] text-secondary mb-1.5">
                    {t("causeLabel")}
                  </p>
                  <p className="text-on-surface-variant leading-relaxed">
                    {t(`issue.${result}.cause`)}
                  </p>
                </div>
                <div className="py-5 last:pb-0">
                  <p className="font-label-sm text-[10px] uppercase tracking-[0.2em] text-secondary mb-1.5">
                    {t("fixLabel")}
                  </p>
                  <p className="text-on-surface-variant leading-relaxed">
                    {t(`issue.${result}.fix`)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 mt-4">
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-2 px-6 py-3 border border-outline-variant text-on-surface-variant text-[11px] uppercase tracking-[0.18em] rounded-full hover:bg-surface-container-low transition-all"
                >
                  <RotateCcw size={13} />
                  {t("restart")}
                </button>
                <Link
                  href="/marketplace"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-on-tertiary-container text-white text-[11px] uppercase tracking-[0.18em] rounded-full hover:brightness-110 transition-all"
                >
                  {t("findNursery")}
                  <ArrowRight size={14} className="rtl:rotate-180" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ── Résultat : recommandation de plantes ── */}
        {result === "reco" && (
          <div className="flex gap-3 md:gap-5">
            <GrowthRail
              stepIndex={stepIndex}
              hasCurrent={false}
              hasResult
              tone={mode}
            />
            <div className="flex-1 bg-white border border-outline-variant/40 rounded-[28px] p-7 md:p-10">
              <span className="inline-flex items-center gap-2 font-label-sm text-[10px] uppercase tracking-[0.22em] text-secondary">
                <Sparkles size={14} />
                {t("resultRecoLabel")}
              </span>

              {recommended.length > 0 ? (
                <>
                  <h3 className="font-headline-lg text-2xl text-primary mt-3 mb-2">
                    {t("resultRecoTitle", { count: recommended.length })}
                  </h3>
                  <p className="text-on-surface-variant mb-7">
                    {t("resultRecoText")}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-5">
                    {recommended.map((p) => (
                      <Link
                        key={p.id}
                        href={`/plant/${p.id}`}
                        className="group block"
                      >
                        <div className="relative aspect-square bg-surface-container-low rounded-2xl overflow-hidden mb-2.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={`/images/${p.image}.webp`}
                            alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Leaf size={13} className="text-on-tertiary-container" />
                          </span>
                        </div>
                        <p className="text-sm text-primary font-medium truncate">
                          {p.name}
                        </p>
                      </Link>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <h3 className="font-headline-lg text-2xl text-primary mt-3 mb-2">
                    {t("resultEmpty")}
                  </h3>
                  <p className="text-on-surface-variant">
                    {t("resultEmptyText")}
                  </p>
                </>
              )}

              <div className="flex flex-wrap gap-3 mt-8">
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-2 px-6 py-3 border border-outline-variant text-on-surface-variant text-[11px] uppercase tracking-[0.18em] rounded-full hover:bg-surface-container-low transition-all"
                >
                  <RotateCcw size={13} />
                  {t("restart")}
                </button>
                <Link
                  href="/marketplace"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-on-tertiary-container text-white text-[11px] uppercase tracking-[0.18em] rounded-full hover:brightness-110 transition-all"
                >
                  {t("findNursery")}
                  <ArrowRight size={14} className="rtl:rotate-180" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}