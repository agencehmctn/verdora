"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Leaf, AlertCircle, Sparkles, RotateCcw, ArrowRight } from "lucide-react";
import { products } from "@/lib/collection";
import {
  problemFlow,
  recommendFlow,
  recommendPlants,
} from "@/lib/diagnose";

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

  const reset = () => {
    setMode(null);
    setQuestionId(null);
    setAnswers({});
    setResult(null);
  };

  const startMode = (m) => {
    setMode(m);
    setAnswers({});
    setResult(null);
    setQuestionId(m === "problem" ? problemFlow.start : recommendFlow.start);
  };

  // ── Parcours PROBLÈME ──────────────────────────────────────
  const handleProblemAnswer = (option) => {
    if (option.result) {
      setResult(option.result);
      setQuestionId(null);
    } else if (option.next) {
      setQuestionId(option.next);
    }
  };

  // ── Parcours RECO ──────────────────────────────────────────
  const handleRecommendAnswer = (question, option) => {
    const nextAnswers = { ...answers, [question.criterion]: option.value };
    setAnswers(nextAnswers);
    if (question.next) {
      setQuestionId(question.next);
    } else {
      setResult("reco");
      setQuestionId(null);
    }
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
    <section className="py-24 md:py-32 bg-surface-container-low">
      <div className="px-6 md:px-margin-desktop max-w-3xl mx-auto">
        {/* En-tête */}
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 font-label-sm text-[11px] uppercase tracking-[0.28em] text-secondary">
            <Leaf size={14} />
            {t("eyebrow")}
          </span>
          <h2 className="font-display-lg text-[1.6rem] md:text-[2.4rem] font-light tracking-[-0.01em] text-primary mt-4">
            {t("title")}
          </h2>
          <p className="text-on-surface-variant mt-4 max-w-xl mx-auto leading-relaxed">
            {t("subtitle")}
          </p>
        </div>

        {/* ── Écran de choix initial ── */}
        {!mode && (
          <div className="grid sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => startMode("problem")}
              className="group text-start p-7 bg-white border border-outline-variant/40 rounded-2xl hover:border-on-tertiary-container hover:shadow-lg transition-all"
            >
              <AlertCircle
                size={26}
                className="text-on-tertiary-container mb-4"
              />
              <h3 className="font-headline-md text-lg text-primary mb-1.5">
                {t("modeProblemTitle")}
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                {t("modeProblemDesc")}
              </p>
              <span className="inline-flex items-center gap-1.5 mt-5 text-[11px] uppercase tracking-[0.18em] text-on-tertiary-container">
                {t("start")}
                <ArrowRight
                  size={14}
                  className="rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform"
                />
              </span>
            </button>

            <button
              type="button"
              onClick={() => startMode("recommend")}
              className="group text-start p-7 bg-white border border-outline-variant/40 rounded-2xl hover:border-on-tertiary-container hover:shadow-lg transition-all"
            >
              <Sparkles size={26} className="text-on-tertiary-container mb-4" />
              <h3 className="font-headline-md text-lg text-primary mb-1.5">
                {t("modeRecommendTitle")}
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                {t("modeRecommendDesc")}
              </p>
              <span className="inline-flex items-center gap-1.5 mt-5 text-[11px] uppercase tracking-[0.18em] text-on-tertiary-container">
                {t("start")}
                <ArrowRight
                  size={14}
                  className="rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform"
                />
              </span>
            </button>
          </div>
        )}

        {/* ── Question en cours ── */}
        {currentQuestion && !result && (
          <div className="bg-white border border-outline-variant/40 rounded-2xl p-7 md:p-9">
            <p className="font-label-sm text-[10px] uppercase tracking-[0.22em] text-secondary mb-3">
              {mode === "problem"
                ? t("problemStep")
                : t("recommendStep")}
            </p>
            <h3 className="font-headline-md text-xl text-primary mb-7 leading-snug">
              {t(`q.${currentQuestion.id}`)}
            </h3>

            <div className="flex flex-col gap-3">
              {currentQuestion.options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() =>
                    mode === "problem"
                      ? handleProblemAnswer(option)
                      : handleRecommendAnswer(currentQuestion, option)
                  }
                  className="group flex items-center justify-between gap-4 px-5 py-4 text-start bg-surface-container-low hover:bg-on-tertiary-container hover:text-white rounded-xl transition-all"
                >
                  <span className="text-sm md:text-base">
                    {t(`a.${currentQuestion.id}.${option.id}`)}
                  </span>
                  <ArrowRight
                    size={16}
                    className="shrink-0 opacity-0 group-hover:opacity-100 rtl:rotate-180 transition-opacity"
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 mt-7 text-[11px] uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary transition-colors"
            >
              <RotateCcw size={13} />
              {t("restart")}
            </button>
          </div>
        )}

        {/* ── Résultat : diagnostic d'un problème ── */}
        {result && result !== "reco" && (
          <div className="bg-white border border-outline-variant/40 rounded-2xl p-7 md:p-9">
            <span className="inline-flex items-center gap-2 font-label-sm text-[10px] uppercase tracking-[0.22em] text-on-tertiary-container">
              <AlertCircle size={14} />
              {t("resultProblemLabel")}
            </span>
            <h3 className="font-headline-lg text-2xl text-primary mt-3 mb-5">
              {t(`issue.${result}.title`)}
            </h3>

            <div className="space-y-5">
              <div>
                <p className="font-label-sm text-[10px] uppercase tracking-[0.2em] text-secondary mb-1.5">
                  {t("causeLabel")}
                </p>
                <p className="text-on-surface-variant leading-relaxed">
                  {t(`issue.${result}.cause`)}
                </p>
              </div>
              <div>
                <p className="font-label-sm text-[10px] uppercase tracking-[0.2em] text-secondary mb-1.5">
                  {t("fixLabel")}
                </p>
                <p className="text-on-surface-variant leading-relaxed">
                  {t(`issue.${result}.fix`)}
                </p>
              </div>
            </div>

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
        )}

        {/* ── Résultat : recommandation de plantes ── */}
        {result === "reco" && (
          <div className="bg-white border border-outline-variant/40 rounded-2xl p-7 md:p-9">
            <span className="inline-flex items-center gap-2 font-label-sm text-[10px] uppercase tracking-[0.22em] text-on-tertiary-container">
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
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {recommended.map((p) => (
                    <Link
                      key={p.id}
                      href={`/plant/${p.id}`}
                      className="group block"
                    >
                      <div className="aspect-square bg-surface-container-low rounded-xl overflow-hidden mb-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`/images/${p.image}.webp`}
                          alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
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
        )}
      </div>
    </section>
  );
}
