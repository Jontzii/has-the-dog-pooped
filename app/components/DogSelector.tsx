import { useUser } from '~/lib/user-context';
import { useI18n } from '~/lib/i18n';
import { LanguageSelector } from '~/components/LanguageSelector';

interface DogSelectorProps {
  onSignOut: () => void;
}

export function DogSelector({ onSignOut }: DogSelectorProps) {
  const { userName, userPicture } = useUser();
  const { t } = useI18n();

  return (
    <div className="flex justify-between w-full mb-8 gap-2 flex-wrap">
      <span className="flex items-center gap-2 text-sm text-gray-500 shrink-0">
        {userPicture && (
          <img
            src={userPicture}
            alt={userName ?? ''}
            className="w-6 h-6 rounded-full object-cover"
            referrerPolicy="no-referrer"
          />
        )}
        <span>
          {t('hi', { name: userName ?? '' })}
        </span>
      </span>
      <div className="flex items-center gap-3 shrink-0">
        <LanguageSelector />
        <button onClick={onSignOut} className="text-xs text-gray-400 hover:text-gray-600 underline">
          {t('signOut')}
        </button>
      </div>
    </div>
  );
}
