import { useState, useRef, useEffect } from 'react';
import type { DogOption } from '~/lib/dog-context';
import { useI18n } from '~/lib/i18n';

interface DogHeaderProps {
  dog: DogOption;
  dogs: DogOption[];
  onSelectDog: (dog: DogOption) => void;
  onOpenSettings: () => void;
  onCreateNew: () => void;
  onJoinWithCode: () => void;
}

export function DogHeader({ dog, dogs, onSelectDog, onOpenSettings, onCreateNew, onJoinWithCode }: DogHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { t } = useI18n();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={isOpen}
            className="flex items-center gap-1.5 text-xl font-semibold hover:text-amber-700 transition-colors"
          >
            🐶 {dog.name}
            {dogs.length > 1 && <span className="text-sm text-gray-400 ml-0.5">▼</span>}
          </button>
          {isOpen && dogs.length > 1 && (
            <div
              role="menu"
              className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-32"
            >
              {dogs.map((d) => (
                <button
                  key={d.id}
                  role="menuitem"
                  onClick={() => {
                    onSelectDog(d);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-amber-50 first:rounded-t-lg last:rounded-b-lg ${
                    d.id === dog.id ? 'font-semibold text-amber-700 bg-amber-50' : 'text-gray-700'
                  }`}
                >
                  🐶 {d.name}
                </button>
              ))}
            </div>
          )}
        </div>
        {dog.role === 'ADMIN' && (
          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">Admin</span>
        )}
        <button
          onClick={onCreateNew}
          className="text-sm bg-amber-100 hover:bg-amber-200 text-amber-800 font-medium rounded-lg px-3 py-1.5 transition-colors"
        >
          {t('newDog')}
        </button>
        <button
          onClick={onJoinWithCode}
          className="text-sm bg-amber-100 hover:bg-amber-200 text-amber-800 font-medium rounded-lg px-3 py-1.5 transition-colors"
        >
          {t('joinShort')}
        </button>
      </div>
      <button onClick={onOpenSettings} className="text-sm text-gray-500 hover:text-gray-700">
        ⚙️ <span className="underline">{t('settings')}</span>
      </button>
    </div>
  );
}
