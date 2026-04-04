import { useState } from 'react';
import type { PoopType } from '~/server/poop';
import { useI18n } from '~/lib/i18n';
import type { Translations } from '~/lib/translations/en';

interface PoopFormProps {
  onSubmit: (data: { poopType: PoopType; note?: string; occurredAt: string }) => void;
  submitting: boolean;
}

export const POOP_TYPE_KEYS: PoopType[] = ['hard_constipated', 'firm_normal', 'soft_runny', 'diarrhea'];

export const POOP_TYPE_LABEL_KEYS: Record<PoopType, keyof Translations> = {
  hard_constipated: 'poopType_hard_constipated',
  firm_normal: 'poopType_firm_normal',
  soft_runny: 'poopType_soft_runny',
  diarrhea: 'poopType_diarrhea',
};

function toLocalTimeValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function PoopForm({ onSubmit, submitting }: PoopFormProps) {
  const [poopType, setPoopType] = useState<PoopType>('firm_normal');
  const [note, setNote] = useState('');
  const [time, setTime] = useState(() => toLocalTimeValue(new Date()));
  const { t } = useI18n();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const today = new Date();
    const [hours, minutes] = time.split(':').map(Number);
    today.setHours(hours ?? 0, minutes ?? 0, 0, 0);
    onSubmit({
      poopType,
      note: note.trim() || undefined,
      occurredAt: today.toISOString(),
    });
    setNote('');
    setTime(toLocalTimeValue(new Date()));
  }

  return (
    <section className="bg-white rounded-2xl shadow p-6 mb-8">
      <h2 className="text-lg font-semibold mb-4">{t('logPoop')}</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="flex flex-col gap-4">
          {/* Time of event */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('timeLabel')} <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
              className="w-full appearance-none border border-gray-300 rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          {/* Poop Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('typeLabel')} <span className="text-red-500">*</span>
            </label>
            <select
              value={poopType}
              onChange={(e) => setPoopType(e.target.value as PoopType)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
            >
              {POOP_TYPE_KEYS.map((key) => (
                <option key={key} value={key}>
                  {t(POOP_TYPE_LABEL_KEYS[key])}
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('notesLabel')}</label>
            <input
              type="text"
              placeholder={t('notesPlaceholder')}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !time}
            className="bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl px-4 py-3 transition-colors"
          >
            {submitting ? t('loggingButton') : t('logPoopButton')}
          </button>
        </div>
      </form>
    </section>
  );
}
