import type { DogOption } from '~/lib/dog-context';

interface DogHeaderProps {
  dog: DogOption;
  onOpenSettings: () => void;
}

export function DogHeader({ dog, onOpenSettings }: DogHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-xl font-semibold">
        🐶 {dog.name}
        {dog.role === 'ADMIN' && (
          <span className="ml-2 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">Admin</span>
        )}
      </h2>
      <button onClick={onOpenSettings} className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer">
        ⚙️ <span className="underline">Settings</span>
      </button>
    </div>
  );
}
