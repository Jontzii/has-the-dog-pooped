import { useState } from 'react';
import type { PoopEntryWithUser } from '~/server/poop';
import { deletePoopEntry } from '~/server/poop';
import { POOP_TYPE_LABEL_KEYS } from './PoopForm';
import { formatTime } from '~/lib/utils';
import { useUser } from '~/lib/user-context';
import { useI18n } from '~/lib/i18n';
import type { PoopType } from '~/server/poop';

interface PoopItemProps {
  entry: PoopEntryWithUser;
  onDelete: (id: number) => void;
}

export function PoopItem({ entry, onDelete }: PoopItemProps) {
  const { userId } = useUser();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const { t } = useI18n();

  const poopType = entry.poopType as PoopType;
  const labelKey = POOP_TYPE_LABEL_KEYS[poopType];
  const poopTypeLabel = labelKey ? t(labelKey) : entry.poopType;

  async function handleConfirmDelete() {
    if (!userId) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deletePoopEntry({ data: { id: entry.id, userId } });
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
        <span className="text-2xl mt-0.5">💩</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-amber-700">
              {poopTypeLabel}
            </span>
          </div>
          {entry.note && <p className="text-sm text-gray-500 truncate">{entry.note}</p>}
          <p className="text-xs text-gray-400 mt-0.5">
            {formatTime(entry.occurredAt)} · {entry.user.name}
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
          <p className="text-xs text-red-700 font-medium mb-2">{t('deleteEntry')}</p>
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
              {t('cancel')}
            </button>
            <button
              onClick={() => void handleConfirmDelete()}
              disabled={deleting}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold rounded-lg px-3 py-1.5 text-xs transition-colors"
            >
              {deleting ? t('deleting') : t('delete')}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
