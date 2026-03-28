import type { Entry } from '@prisma/client';
import { formatDate } from '~/lib/utils';

interface EntryItemProps {
  entry: Entry;
}

export function EntryItem({ entry }: EntryItemProps) {
  return (
    <li className="bg-white rounded-xl shadow px-4 py-3 flex items-center gap-3">
      <span className="text-2xl">{entry.type === 'poop' ? '💩' : '🍖'}</span>
      <div className="flex-1 min-w-0">
        <p className="font-medium capitalize">{entry.type}</p>
        {entry.note && <p className="text-sm text-gray-500 truncate">{entry.note}</p>}
      </div>
      <time className="text-xs text-gray-400 shrink-0">{formatDate(entry.createdAt)}</time>
    </li>
  );
}
