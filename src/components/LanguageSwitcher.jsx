"use client";
import { usePathname, useRouter } from '@/i18n/navigation';
import { useLocale } from 'next-intl';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const switchLocale = (newLocale) => {
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <div className="flex items-center gap-2 font-label-sm text-label-sm uppercase tracking-widest">
      <button
        onClick={() => switchLocale('fr')}
        className={`transition-colors ${
          locale === 'fr' ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
        }`}
      >
        FR
      </button>
      <span className="text-on-surface-variant/30">/</span>
      <button
        onClick={() => switchLocale('ar')}
        className={`transition-colors ${
          locale === 'ar' ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
        }`}
      >
        AR
      </button>
      <span className="text-on-surface-variant/30">/</span>
      <button
        onClick={() => switchLocale('en')}
        className={`transition-colors ${
          locale === 'en' ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
        }`}
      >
        EN
      </button>
    </div>
  );
}