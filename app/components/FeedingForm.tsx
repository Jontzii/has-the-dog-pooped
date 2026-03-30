import { useState } from 'react';
import type { FoodType } from '~/server/feeding';

interface FeedingFormProps {
  onSubmit: (data: { amountGrams: number; foodType: FoodType; note?: string; givenAt: string }) => void;
  submitting: boolean;
}

const FOOD_TYPE_LABELS: Record<FoodType, string> = {
  dry_food: 'Dry Food',
  wet_food: 'Wet Food',
  other: 'Other',
};

function toLocalTimeValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function FeedingForm({ onSubmit, submitting }: FeedingFormProps) {
  const [amountStr, setAmountStr] = useState('');
  const [foodType, setFoodType] = useState<FoodType>('dry_food');
  const [note, setNote] = useState('');
  const [givenAt, setGivenAt] = useState(() => toLocalTimeValue(new Date()));
  const [errors, setErrors] = useState<{ amount?: string }>({});

  function validate(): boolean {
    const errs: { amount?: string } = {};
    const parsed = Number(amountStr);
    if (!amountStr || isNaN(parsed) || parsed <= 0) {
      errs.amount = 'Amount must be a number greater than 0.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    const trimmedNote = note.trim();
    const today = new Date();
    const [hours, minutes] = givenAt.split(':').map(Number);
    today.setHours(hours ?? 0, minutes ?? 0, 0, 0);
    onSubmit({
      amountGrams: Math.round(Number(amountStr)),
      foodType,
      note: foodType === 'other' && trimmedNote ? trimmedNote : undefined,
      givenAt: today.toISOString(),
    });
    setAmountStr('');
    setNote('');
    setGivenAt(toLocalTimeValue(new Date()));
    setErrors({});
  }

  const amountNum = Number(amountStr);
  const isFormValid = amountStr !== '' && !isNaN(amountNum) && amountNum > 0 && givenAt !== '';

  return (
    <section className="bg-white rounded-2xl shadow p-6 mb-8">
      <h2 className="text-lg font-semibold mb-4">Log Feeding</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="flex flex-col gap-4">
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount (grams) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              placeholder="e.g. 150"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              className={`w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 ${
                errors.amount ? 'border-red-400' : 'border-gray-300'
              }`}
            />
            {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount}</p>}
          </div>

          {/* Food Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Food Type <span className="text-red-500">*</span>
            </label>
            <select
              value={foodType}
              onChange={(e) => setFoodType(e.target.value as FoodType)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
            >
              {(Object.keys(FOOD_TYPE_LABELS) as FoodType[]).map((key) => (
                <option key={key} value={key}>
                  {FOOD_TYPE_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          {/* Given At */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">When was it given?</label>
            <input
              type="time"
              value={givenAt}
              onChange={(e) => setGivenAt(e.target.value)}
              className="w-full appearance-none border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>

          {/* Conditional Note – only shown when food type is "other" */}
          {foodType === 'other' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Note (optional)</label>
              <input
                type="text"
                placeholder="Describe the food..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !isFormValid}
            className="bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl px-4 py-3 transition-colors"
          >
            {submitting ? 'Logging…' : '🍖 Log Feeding'}
          </button>
        </div>
      </form>
    </section>
  );
}
