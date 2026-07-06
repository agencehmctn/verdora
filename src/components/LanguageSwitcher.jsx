"use client";
import { useState, useRef, useEffect } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { ChevronDown, Check } from "lucide-react";

const LOCALES = [
  { code: "fr", label: "Français", short: "FR" },
  { code: "ar", label: "العربية", short: "AR" },
  { code: "en", label: "English", short: "EN" },
];
export default function LanguageSwitcher({ variant = "dark", dropUp = false, inline = false }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const current = LOCALES.find((l) => l.code === locale) || LOCALES[0];

  const switchLocale = (newLocale) => {
    setOpen(false);
    router.replace(pathname, { locale: newLocale });
  };

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // ── Version inline (menu mobile) : trois langues à plat ──
  if (inline) {
    return (
      <div className="flex items-center gap-2">
        {LOCALES.map((l) => {
          const active = l.code === locale;
          return (
            <button
              key={l.code}
              type="button"
              onClick={() => switchLocale(l.code)}
              dir={l.code === "ar" ? "rtl" : "ltr"}
              className={[
                "px-3 py-1.5 font-label-sm text-[11px] uppercase tracking-[0.12em] border transition-all",
                active
                  ? "bg-primary text-white border-primary"
                  : "border-outline-variant text-on-surface-variant hover:bg-surface-container-low",
              ].join(" ")}
            >
              {l.short}
            </button>
          );
        })}
      </div>
    );
  }

  // Couleur du bouton selon le fond (hero transparent vs scrolled)
  const triggerColor =
    variant === "light"
      ? "text-white hover:text-white/70"
      : "text-on-surface-variant hover:text-primary";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label="Language"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1 font-label-sm text-[11px] uppercase tracking-[0.14em] transition-colors ${triggerColor}`}
      >
        {current.short}
        <ChevronDown
          size={13}
          aria-hidden="true"
          className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
      <div
  className={`absolute right-0 rtl:right-auto rtl:left-0 min-w-[150px] bg-white rounded-xl shadow-[0_24px_60px_rgba(0,0,0,.16)] border border-black/5 overflow-hidden py-1.5 z-50 ${
    dropUp ? "bottom-9" : "top-8"
  }`}
>
          {LOCALES.map((l) => {
            const active = l.code === locale;
            return (
              <button
                key={l.code}
                type="button"
                onClick={() => switchLocale(l.code)}
                dir={l.code === "ar" ? "rtl" : "ltr"}
                className={[
                  "w-full flex items-center justify-between gap-3 px-4 py-2.5 transition-colors text-left",
                  active
                    ? "bg-surface-container-low text-primary"
                    : "text-on-surface-variant hover:bg-surface-container-low hover:text-primary",
                ].join(" ")}
              >
                <span className="font-label-sm text-[12px] tracking-wide">{l.label}</span>
                {active && <Check size={14} aria-hidden="true" className="shrink-0 text-on-tertiary-container" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}