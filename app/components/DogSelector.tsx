import { useUser } from '~/lib/user-context';

interface DogSelectorProps {
  onSignOut: () => void;
}

export function DogSelector({ onSignOut }: DogSelectorProps) {
  const { userName, userPicture } = useUser();

  return (
    <div className="flex justify-between w-full mb-8">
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
          Hi, <strong>{userName}</strong>!
        </span>
      </span>
      <button onClick={onSignOut} className="text-xs text-gray-400 hover:text-gray-600 underline shrink-0">
        Sign out
      </button>
    </div>
  );
}
