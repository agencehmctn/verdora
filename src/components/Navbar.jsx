"use client";


import { useState, useEffect, useRef } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Search, Heart, Menu, X } from "lucide-react";
import { gsap } from "gsap";
import LanguageSwitcher from "./LanguageSwitcher";

function VerdoraIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 48 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M24 18 C18 10, 8 8, 10 2 C10 2, 22 4, 26 16"
        fill="#6B7F5E"
        opacity="0.85"
      />
      <path
        d="M25 22 C30 14, 40 14, 38 8 C38 8, 28 10, 24 20"
        fill="#8A9E78"
        opacity="0.9"
      />
      <line x1="24" y1="38" x2="24" y2="20" stroke="#6B7F5E" strokeWidth="1.2" strokeLinecap="round" />
      <polyline
        points="6,8 24,38 42,8"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export default function Navbar({ favoriteCount = 0 }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const t = useTranslations("Navbar");
  const navRef = useRef(null);
  const mobileMenuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!navRef.current) return;
    gsap.fromTo(
      navRef.current,
      { opacity: 0, y: -12 },
      { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", delay: 0.1 }
    );
  }, []);

  useEffect(() => {
    const el = mobileMenuRef.current;
    if (!el) return;
    if (mobileOpen) {
      gsap.fromTo(
        el,
        { opacity: 0, y: -8 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }
      );
    }
  }, [mobileOpen]);

  const links = [
    { href: "/", label: t("home") },
    { href: "/collection", label: t("collection") },
    { href: "/collection/rare", label: t("rareSpecies") },
    { href: "/care", label: t("care") },
  ];

  return (
    <nav
      ref={navRef}
      className={[
        "fixed top-0 inset-x-0 z-50 transition-all duration-500",
       scrolled
? "bg-white/80 backdrop-blur-xl shadow-[0_18px_40px_rgba(0,0,0,.09)] border-b border-black/5"
: "bg-gradient-to-b from-black/35 via-black/10 to-transparent",
      ].join(" ")}
    >
      <div className="max-w-container-max mx-auto px-6 md:px-margin-desktop h-20 flex items-center justify-between gap-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 hover:opacity-80 transition-opacity shrink-0"
        >
         <VerdoraIcon
className={`h-8 w-auto transition-colors duration-500 ${
scrolled ? "text-primary" : "text-white"
}`}
/>
         <span
className={`
font-display-lg
text-headline-md
tracking-tight
transition-colors
duration-500
${scrolled ? "text-primary" : "text-white"}
`}
>
Verdora
</span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-8">
          {links.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={[
                    "font-label-sm text-label-sm uppercase tracking-[0.18em] transition-colors duration-200 relative group",
                  active
? (scrolled ? "text-primary" : "text-white")
: (
scrolled
? "text-neutral-600 hover:text-primary"
: "text-white/80 hover:text-white"
),
                  ].join(" ")}
                >
                  {label}
                  <span
                    className={[
                      "absolute -bottom-1 left-0 h-px bg-on-tertiary-container transition-all duration-300",
                      active ? "w-full" : "w-0 group-hover:w-full",
                    ].join(" ")}
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-5">
          <button
            aria-label="Search"
            className={`w-9 h-9 flex items-center justify-center transition-colors duration-500
${scrolled
? "text-neutral-700 hover:text-primary"
: "text-white hover:text-white/70"}`}
          >
            <Search size={18} />
          </button>

          <Link
            href="/favorites"
            aria-label={`Favorites (${favoriteCount})`}
            className={`relative w-9 h-9 flex items-center justify-center transition-colors duration-500
${scrolled
? "text-neutral-700 hover:text-primary"
: "text-white hover:text-white/70"}`}
          >
            <Heart size={18} />
            {favoriteCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-on-tertiary-container text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
                {favoriteCount}
              </span>
            )}
          </Link>

          {/* Separator */}
          <span className="w-px h-5 bg-outline-variant/40" />

          <LanguageSwitcher />
        </div>

        {/* Mobile toggle */}
        <div className="flex md:hidden items-center gap-3">
          <Link
            href="/favorites"
            aria-label={`Favorites (${favoriteCount})`}
            className="relative w-9 h-9 flex items-center justify-center text-on-surface-variant"
          >
            <Heart size={18} />
            {favoriteCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-on-tertiary-container text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {favoriteCount}
              </span>
            )}
          </Link>
          <button
            aria-label="Menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="w-9 h-9 flex items-center justify-center text-primary"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          ref={mobileMenuRef}
          className="md:hidden bg-background/98 backdrop-blur-md border-t border-outline-variant/30 px-6 py-8 flex flex-col gap-6"
        >
          {links.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={[
                  "font-label-sm text-label-sm uppercase tracking-[0.2em] transition-colors",
                  active ? "text-primary" : "text-on-surface-variant",
                ].join(" ")}
              >
                {label}
              </Link>
            );
          })}

          <div className="pt-2 border-t border-outline-variant/20">
            <LanguageSwitcher />
          </div>
        </div>
      )}
    </nav>
  );
}