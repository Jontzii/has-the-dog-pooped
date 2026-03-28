import { useState } from 'react';
import type { FeedingEntryWithUser } from '~/server/feeding';
import { deleteFeedingEntry } from '~/server/feeding';
import { formatTime } from '~/lib/utils';
import { useUser } from '~/lib/user-context';

const FOOD_TYPE_LABELS: Record<string, string> = {
  dry_food: 'Dry Food',
  wet_food: 'Wet Food',
  other: 'Other',
};

interface FeedingItemProps {
  entry: FeedingEntryWithUser;
  onDelete: (id: number) => void;
}

export function FeedingItem({ entry, onDelete }: FeedingItemProps) {
  const { userId } = useUser();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  async function handleConfirmDelete() {
    if (!userId) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteFeedingEntry({ data: { id: entry.id, userId } });
      onDelete(entry.id);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete entry');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <li className="bg-white rounded-xl shadow px-4 py-3">
      <div className="flex items-start gap-3">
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
        {!confirmDelete && userId != null && (
          <button
            onClick={() => setConfirmDelete(true)}
            aria-label="Delete entry"
            className="text-gray-300 hover:text-red-400 transition-colors shrink-0 mt-0.5"
          >
            🗑️
          </button>
        )}
      </div>
      {confirmDelete && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3">
          <p className="text-xs text-red-700 font-medium mb-2">Delete this feeding entry?</p>
          {deleteError && <p className="text-xs text-red-600 mb-2">{deleteError}</p>}
          <div className="flex gap-2">
            <button
              onClick={() => {
                setConfirmDelete(false);
                setDeleteError('');
              }}
              disabled={deleting}
              className="flex-1 border border-gray-300 hover:bg-gray-50 disabled:opacity-50 text-gray-700 font-medium rounded-lg px-3 py-1.5 text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => void handleConfirmDelete()}
              disabled={deleting}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold rounded-lg px-3 py-1.5 text-xs transition-colors"
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
