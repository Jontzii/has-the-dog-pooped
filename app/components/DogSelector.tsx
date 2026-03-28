import type { DogOption } from '~/lib/dog-context';

interface DogSelectorProps {
  dogs: DogOption[];
  activeDog: DogOption | null;
  onSelect: (dog: DogOption) => void;
  onCreateNew: () => void;
  onJoinWithCode: () => void;
  userName: string;
  userPicture: string | null;
  onSignOut: () => void;
}

export function DogSelector({
  dogs,
  activeDog,
  onSelect,
  onCreateNew,
  onJoinWithCode,
  userName,
  userPicture,
  onSignOut,
}: DogSelectorProps) {
  return (
    <div className="flex items-center gap-2 mb-8 flex-wrap">
      <span className="flex items-center gap-2 text-sm text-gray-500 shrink-0">
        {userPicture && (
          <img
            src={userPicture}
            alt={userName}
            className="w-6 h-6 rounded-full object-cover"
            referrerPolicy="no-referrer"
          />
        )}
        <span className="gap-0">
          Hi, <strong>{userName}</strong>!
        </span>
      </span>
      <div className="flex-1 flex items-center gap-2 flex-wrap">
        {dogs.length > 0 ? (
          <select
            value={activeDog?.id ?? ''}
            onChange={(e) => {
              const dog = dogs.find((d) => d.id === e.target.value);
              if (dog) onSelect(dog);
            }}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            {dogs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        ) : (
          <span className="text-sm text-gray-400">No dogs yet</span>
        )}
        <button
          onClick={onCreateNew}
          className="text-sm bg-amber-100 hover:bg-amber-200 text-amber-800 font-medium rounded-lg px-3 py-1.5 transition-colors"
        >
          + New Dog
        </button>
        <button
          onClick={onJoinWithCode}
          className="text-sm bg-amber-100 hover:bg-amber-200 text-amber-800 font-medium rounded-lg px-3 py-1.5 transition-colors"
        >
          🔗 Join
        </button>
      </div>
      <button onClick={onSignOut} className="text-xs text-gray-400 hover:text-gray-600 underline shrink-0">
        Sign out
      </button>
    </div>
  );
}
