import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { en, type Translations } from './translations/en';
import { fi } from './translations/fi';

export type Locale = 'en' | 'fi';

const translations: Record<Locale, Translations> = { en, fi };

const STORAGE_KEY = 'htdp_locale';

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: keyof Translations, vars?: Record<string, string>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en');

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'fi' || stored === 'en') {
      setLocaleState(stored);
    }
  }, []);

  function setLocale(newLocale: Locale) {
    setLocaleState(newLocale);
    localStorage.setItem(STORAGE_KEY, newLocale);
  }

  function t(key: keyof Translations, vars?: Record<string, string>): string {
    const trans = translations[locale];
    let result: string = trans[key] as string;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        result = result.replaceAll(`{{${k}}}`, v);
      }
    }
    return result;
  }

  return <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
