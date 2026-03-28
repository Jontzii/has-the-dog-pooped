import { useState, useEffect, useCallback } from 'react';
import { getDogMembers, removeDogMember, updateMemberRole, deleteDog } from '~/server/dogs';
import type { DogOption } from '~/lib/dog-context';
import { CreateInviteModal } from '~/components/CreateInviteModal';

interface Member {
  id: number;
  userId: number;
  dogId: string;
  role: string;
  user: { id: number; name: string };
}

interface SettingsPanelProps {
  dog: DogOption;
  userId: number;
  onClose: () => void;
  onDogDeleted: () => void;
}

export function SettingsPanel({ dog, userId, onClose, onDogDeleted }: SettingsPanelProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showInvite, setShowInvite] = useState(false);

  const isAdmin = dog.role === 'ADMIN';

  const loadMembers = useCallback(async () => {
    const data = await getDogMembers({ data: { dogId: dog.id } });
    setMembers(data as Member[]);
    setLoading(false);
  }, [dog.id]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  async function handleRemove(targetUserId: number) {
    try {
      await removeDogMember({
        data: { dogId: dog.id, targetUserId, actingUserId: userId },
      });
      await loadMembers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove member');
    }
  }

  async function handleRoleToggle(targetUserId: number, currentRole: string) {
    const newRole = currentRole === 'ADMIN' ? 'MEMBER' : 'ADMIN';
    try {
      await updateMemberRole({
        data: {
          dogId: dog.id,
          targetUserId,
          role: newRole as 'ADMIN' | 'MEMBER',
          actingUserId: userId,
        },
      });
      await loadMembers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update role');
    }
  }

  async function handleConfirmDelete() {
    setDeleting(true);
    setError('');
    try {
      await deleteDog({ data: { dogId: dog.id, actingUserId: userId } });
      onDogDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete dog');
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold mb-4">⚙️ Settings — {dog.name}</h2>

        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">👥 Members</p>

        {loading ? (
          <p className="text-gray-400 text-sm text-center py-4">Loading…</p>
        ) : (
          <ul className="space-y-2 mb-4">
            {members.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium flex-1 truncate">
                  {m.user.name}
                  {m.userId === userId && <span className="text-gray-400 ml-1">(you)</span>}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    m.role === 'ADMIN' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {m.role === 'ADMIN' ? '⭐ Admin' : 'Member'}
                </span>
                {isAdmin && (
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => void handleRoleToggle(m.userId, m.role)}
                      title={m.role === 'ADMIN' ? 'Downgrade to Member' : 'Promote to Admin'}
                      className="text-xs text-blue-500 hover:text-blue-700 underline cursor-pointer"
                    >
                      {m.role === 'ADMIN' ? '↓' : '↑'}
                    </button>
                    <button
                      onClick={() => void handleRemove(m.userId)}
                      title="Remove member"
                      className="text-xs text-red-400 hover:text-red-600 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {error && <p className="text-red-500 text-xs mb-3 bg-red-50 rounded p-2">{error}</p>}

        {isAdmin && (
          <button
            onClick={() => setShowInvite(true)}
            className="mt-3 w-full border border-amber-300 hover:bg-amber-50 text-amber-700 font-medium rounded-xl px-4 py-2 transition-colors text-sm cursor-pointer"
          >
            🔗 Invite Member
          </button>
        )}

        <button
          onClick={onClose}
          className="mt-4 w-full border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-xl px-4 py-2 transition-colors text-sm cursor-pointer"
        >
          Close
        </button>

        {isAdmin && !showDeleteConfirm && (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="mt-2 w-full border border-red-300 hover:bg-red-50 text-red-600 font-medium rounded-xl px-4 py-2 transition-colors text-sm cursor-pointer"
          >
            🗑️ Delete Dog
          </button>
        )}

        {isAdmin && showDeleteConfirm && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-700 font-medium mb-1">Delete {dog.name}?</p>
            <p className="text-xs text-red-500 mb-3">This will permanently remove all entries and cannot be undone.</p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="flex-1 border border-gray-300 hover:bg-gray-50 disabled:opacity-50 text-gray-700 font-medium rounded-lg px-3 py-1.5 text-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={() => void handleConfirmDelete()}
                disabled={deleting}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold rounded-lg px-3 py-1.5 text-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        )}
      </div>
      {showInvite && <CreateInviteModal dog={dog} userId={userId} onClose={() => setShowInvite(false)} />}
    </div>
  );
}
