"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Pagination : fenêtre glissante + ellipses de saut.
 * Corail (--color-on-tertiary-container) = couleur d'interaction.
 * Responsive : 5 éléments max sur mobile, 7 sur desktop.
 */
function buildRange(page, pageCount, siblings) {
  const total = siblings * 2 + 5;
  if (pageCount <= total) return Array.from({ length: pageCount }, (_, i) => i + 1);

  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, pageCount);
  const dotsL = left > 2;
  const dotsR = right < pageCount - 1;

  if (!dotsL && dotsR) {
    const len = 3 + siblings * 2;
    return [...Array.from({ length: len }, (_, i) => i + 1), "dots-r", pageCount];
  }
  if (dotsL && !dotsR) {
    const len = 3 + siblings * 2;
    return [1, "dots-l", ...Array.from({ length: len }, (_, i) => pageCount - len + 1 + i)];
  }
  return [
    1,
    "dots-l",
    ...Array.from({ length: right - left + 1 }, (_, i) => left + i),
    "dots-r",
    pageCount,
  ];
}

export default function Pagination({ page, pageCount, onChange, rtl = false }) {
  const [siblings, setSiblings] = useState(1);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => setSiblings(mq.matches ? 0 : 1);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const items = useMemo(
    () => buildRange(page, pageCount, siblings),
    [page, pageCount, siblings]
  );

  if (pageCount <= 1) return null;

  const go = (p) => {
    const next = Math.min(Math.max(p, 1), pageCount);
    if (next !== page) onChange(next);
  };

  const Prev = rtl ? ChevronRight : ChevronLeft;
  const Next = rtl ? ChevronLeft : ChevronRight;

  const arrowCls =
    "w-8 h-8 md:w-9 md:h-9 inline-flex items-center justify-center rounded-full " +
    "text-on-surface-variant transition-colors duration-200 cursor-pointer " +
    "hover:bg-surface-container-low hover:text-on-tertiary-container " +
    "disabled:opacity-25 disabled:pointer-events-none disabled:cursor-default";

  return (
    <nav
      aria-label="Pagination"
      dir={rtl ? "rtl" : "ltr"}
      className="mt-16 flex flex-col items-center gap-4 select-none"
    >
      <div className="flex items-center gap-0.5 md:gap-1">
        {/* Précédent */}
        <button
          type="button"
          onClick={() => go(page - 1)}
          disabled={page === 1}
          aria-label="Page précédente"
          className={arrowCls}
        >
          <Prev size={15} strokeWidth={1.75} />
        </button>

        {/* Pages */}
        {items.map((it, i) => {
          if (typeof it === "string") {
            const jump =
              it === "dots-l"
                ? Math.max(1, page - 5)
                : Math.min(pageCount, page + 5);
            return (
              <button
                key={`${it}-${i}`}
                type="button"
                onClick={() => go(jump)}
                aria-label={it === "dots-l" ? "Pages précédentes" : "Pages suivantes"}
                className="w-6 h-8 md:h-9 inline-flex items-center justify-center cursor-pointer text-[13px] leading-none text-outline hover:text-on-tertiary-container transition-colors"
              >
                …
              </button>
            );
          }

          const active = it === page;
          return (
            <button
              key={it}
              type="button"
              onClick={() => go(it)}
              aria-current={active ? "page" : undefined}
              aria-label={`Page ${it}`}
              className={[
                "w-7 h-7 md:w-9 md:h-9 inline-flex items-center justify-center rounded-full",
                "text-[13px] tabular-nums cursor-pointer transition-colors duration-200",
                active
                  ? "bg-on-tertiary-container text-white"
                  : "text-on-surface-variant font-medium hover:bg-surface-container-low hover:text-on-tertiary-container",
              ].join(" ")}
            >
              {it}
            </button>
          );
        })}

        {/* Suivant */}
        <button
          type="button"
          onClick={() => go(page + 1)}
          disabled={page === pageCount}
          aria-label="Page suivante"
          className={arrowCls}
        >
          <Next size={15} strokeWidth={1.75} />
        </button>
      </div>

      {/* Compteur + progression */}
      <div className="flex items-center gap-2.5">
        <span className="text-[10px] uppercase tracking-widest text-on-surface-variant/60 tabular-nums">
          {page} / {pageCount}
        </span>
        <div className="h-px w-20 md:w-32 bg-outline-variant/40 rounded-full overflow-hidden">
          <div
            className="h-full bg-on-tertiary-container transition-all duration-500 ease-out"
            style={{ width: `${(page / pageCount) * 100}%` }}
          />
        </div>
      </div>
    </nav>
  );
}