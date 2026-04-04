import { useI18n, type Locale } from '~/lib/i18n';

const LOCALE_LABELS: Record<Locale, string> = {
  en: 'EN',
  fi: 'FI',
};

export function LanguageSelector() {
  const { locale, setLocale, t } = useI18n();

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs text-gray-400">{t('language')}:</span>
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        aria-label={t('language')}
        className="text-xs text-gray-500 border border-gray-200 rounded px-1.5 py-0.5 bg-white focus:outline-none focus:ring-1 focus:ring-amber-400"
      >
        {(Object.keys(LOCALE_LABELS) as Locale[]).map((l) => (
          <option key={l} value={l}>
            {LOCALE_LABELS[l]}
          </option>
        ))}
      </select>
    </div>
  );
}
