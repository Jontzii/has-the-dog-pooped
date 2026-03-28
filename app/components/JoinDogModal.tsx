import { useState } from 'react';
import { joinDogWithInvite } from '~/server/dogs';

interface JoinDogModalProps {
  userId: number;
  onJoined: (dogId: string) => void;
  onClose: () => void;
}

export function JoinDogModal({ userId, onJoined, onClose }: JoinDogModalProps) {
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const result = await joinDogWithInvite({ data: { code: code.trim(), userId } });
      onJoined(result.dogId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join. Please check the code and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold mb-1">🐾 Join a Dog</h2>
        <p className="text-xs text-gray-500 mb-4">Enter the 8-digit invite code you received.</p>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            inputMode="numeric"
            placeholder="12345678"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 8))}
            autoFocus
            maxLength={8}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm text-center font-mono tracking-widest mb-4 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          {error && <p className="text-red-500 text-sm mb-3 bg-red-50 rounded p-2">{error}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-xl px-4 py-2 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || code.length !== 8}
              className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold rounded-xl px-4 py-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {submitting ? 'Joining…' : 'Join'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
