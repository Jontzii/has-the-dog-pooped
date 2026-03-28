import type { PoopEntryWithUser } from '~/server/poop';
import { POOP_TYPE_LABELS } from './PoopForm';
import { formatTime } from '~/lib/utils';

interface PoopItemProps {
  entry: PoopEntryWithUser;
}

export function PoopItem({ entry }: PoopItemProps) {
  return (
    <li className="bg-white rounded-xl shadow px-4 py-3 flex items-start gap-3">
      <span className="text-2xl mt-0.5">💩</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-amber-700">
            {POOP_TYPE_LABELS[entry.poopType as keyof typeof POOP_TYPE_LABELS] ?? entry.poopType}
          </span>
        </div>
        {entry.note && <p className="text-sm text-gray-500 truncate">{entry.note}</p>}
        <p className="text-xs text-gray-400 mt-0.5">
          {formatTime(entry.occurredAt)} · {entry.user.name}
        </p>
      </div>
    </li>
  );
}
