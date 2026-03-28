import type { FeedingEntryWithUser } from '~/server/feeding';
import { formatTime } from '~/lib/utils';

const FOOD_TYPE_LABELS: Record<string, string> = {
  dry_food: 'Dry Food',
  wet_food: 'Wet Food',
  other: 'Other',
};

interface FeedingItemProps {
  entry: FeedingEntryWithUser;
}

export function FeedingItem({ entry }: FeedingItemProps) {
  return (
    <li className="bg-white rounded-xl shadow px-4 py-3 flex items-start gap-3">
      <span className="text-2xl mt-0.5">🍖</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-green-700">{entry.amountGrams}g</span>
          <span className="text-sm text-gray-600">{FOOD_TYPE_LABELS[entry.foodType] ?? entry.foodType}</span>
        </div>
        {entry.note && <p className="text-sm text-gray-500 truncate">{entry.note}</p>}
        <p className="text-xs text-gray-400 mt-0.5">
          {formatTime(entry.givenAt)} · {entry.user.name}
        </p>
      </div>
    </li>
  );
}
