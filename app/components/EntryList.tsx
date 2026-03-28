import type { Entry } from '@prisma/client';
import { EntryItem } from './EntryItem';

interface EntryListProps {
  entries: Entry[];
}

export function EntryList({ entries }: EntryListProps) {
  return (
    <section>
      <h2 className="text-lg font-semibold mb-3">Recent Events</h2>
      {entries.length === 0 ? (
        <p className="text-gray-400 text-center py-8">No events logged yet. Log the first one above!</p>
      ) : (
        <ul className="space-y-3">
          {entries.map((entry) => (
            <EntryItem key={entry.id} entry={entry} />
          ))}
        </ul>
      )}
    </section>
  );
}
