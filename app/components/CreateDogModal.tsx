import { useState } from 'react';
import { createDog } from '~/server/dogs';
import type { DogOption } from '~/lib/dog-context';
import { useI18n } from '~/lib/i18n';

interface CreateDogModalProps {
  userId: number;
  onCreated: (dog: DogOption) => void;
  onClose: () => void;
}

export function CreateDogModal({ userId, onCreated, onClose }: CreateDogModalProps) {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { t } = useI18n();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const dog = await createDog({ data: { name: name.trim(), userId } });
      onCreated({ id: dog.id, name: dog.name, role: 'ADMIN' });
    } catch {
      setError(t('somethingWentWrong'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold mb-4">{t('addDogTitle')}</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder={t('dogNamePlaceholder')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-xl px-4 py-2 transition-colors"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting || !name.trim()}
              className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold rounded-xl px-4 py-2 transition-colors"
            >
              {submitting ? t('creating') : t('create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
