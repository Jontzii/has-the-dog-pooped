import { useState } from 'react';
import { createDogInvite } from '~/server/dogs';
import type { DogOption } from '~/lib/dog-context';
import { useI18n } from '~/lib/i18n';

interface CreateInviteModalProps {
  dog: DogOption;
  userId: number;
  onClose: () => void;
}

export function CreateInviteModal({ dog, userId, onClose }: CreateInviteModalProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [copied, setCopied] = useState(false);
  const { t } = useI18n();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const invite = await createDogInvite({
        data: { dogId: dog.id, email: email.trim(), actingUserId: userId },
      });
      setInviteCode(invite.code);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('somethingWentWrong'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard write failed; user can copy manually
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold mb-1">{t('inviteTo', { name: dog.name })}</h2>
        <p className="text-xs text-gray-500 mb-4">{t('inviteCodeValid')}</p>

        {!inviteCode ? (
          <form onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('emailAddress')}</label>
            <input
              type="email"
              placeholder={t('emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            {error && <p className="text-red-500 text-sm mb-3 bg-red-50 rounded p-2">{error}</p>}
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
                disabled={submitting || !email.trim()}
                className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold rounded-xl px-4 py-2 transition-colors"
              >
                {submitting ? t('creating') : t('createInviteButton')}
              </button>
            </div>
          </form>
        ) : (
          <div>
            <p className="text-sm text-gray-600 mb-3">
              {t('shareCode', { email }).split(email).flatMap((part, i) =>
                i === 0 ? [part] : [<strong key="email">{email}</strong>, part],
              )}
            </p>
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-4">
              <span className="text-2xl font-mono font-bold tracking-widest text-gray-800 flex-1 text-center">
                {inviteCode}
              </span>
              <button
                onClick={() => void handleCopy()}
                title={t('copy')}
                className="text-sm text-amber-600 hover:text-amber-800 font-medium shrink-0"
              >
                {copied ? t('copied') : t('copy')}
              </button>
            </div>
            <button
              onClick={onClose}
              className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-xl px-4 py-2 transition-colors text-sm"
            >
              {t('done')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
