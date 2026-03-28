import { useState, useEffect, useCallback } from 'react';
import { getDogMembers, addDogMember, removeDogMember, updateMemberRole, deleteDog } from '~/server/dogs';
import type { DogOption } from '~/lib/dog-context';

interface Member {
  id: number;
  userId: number;
  dogId: string;
  role: string;
  user: { id: number; name: string };
}

interface MembersPanelProps {
  dog: DogOption;
  userId: number;
  onClose: () => void;
  onDogDeleted: () => void;
}

export function MembersPanel({ dog, userId, onClose, onDogDeleted }: MembersPanelProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [addName, setAddName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isAdmin = dog.role === 'ADMIN';

  const loadMembers = useCallback(async () => {
    const data = await getDogMembers({ data: { dogId: dog.id } });
    setMembers(data as Member[]);
    setLoading(false);
  }, [dog.id]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!addName.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await addDogMember({
        data: { dogId: dog.id, userName: addName.trim(), actingUserId: userId },
      });
      setAddName('');
      await loadMembers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add member');
    } finally {
      setSubmitting(false);
    }
  }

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

  async function handleDeleteDog() {
    if (!window.confirm(`Are you sure you want to delete "${dog.name}"? This will remove all entries and cannot be undone.`)) {
      return;
    }
    try {
      await deleteDog({ data: { dogId: dog.id, actingUserId: userId } });
      onDogDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete dog');
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold mb-4">👥 Members of {dog.name}</h2>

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
                      className="text-xs text-blue-500 hover:text-blue-700 underline"
                    >
                      {m.role === 'ADMIN' ? '↓' : '↑'}
                    </button>
                    <button
                      onClick={() => void handleRemove(m.userId)}
                      title="Remove member"
                      className="text-xs text-red-400 hover:text-red-600"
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
          <form onSubmit={handleAdd} className="flex gap-2 mt-2">
            <input
              type="text"
              placeholder="Add by name…"
              value={addName}
              onChange={(e) => setAddName(e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <button
              type="submit"
              disabled={submitting || !addName.trim()}
              className="bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-sm font-medium rounded-lg px-3 py-1.5 transition-colors"
            >
              Add
            </button>
          </form>
        )}

        <button
          onClick={onClose}
          className="mt-4 w-full border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-xl px-4 py-2 transition-colors text-sm"
        >
          Close
        </button>

        {isAdmin && (
          <button
            onClick={() => void handleDeleteDog()}
            className="mt-2 w-full border border-red-300 hover:bg-red-50 text-red-600 font-medium rounded-xl px-4 py-2 transition-colors text-sm"
          >
            🗑️ Delete Dog
          </button>
        )}
      </div>
    </div>
  );
}
