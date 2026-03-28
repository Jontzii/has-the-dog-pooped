interface LogEventFormProps {
  note: string;
  onNoteChange: (note: string) => void;
  onLog: (type: 'poop' | 'feed') => void;
  submitting: boolean;
}

export function LogEventForm({ note, onNoteChange, onLog, submitting }: LogEventFormProps) {
  return (
    <section className="bg-white rounded-2xl shadow p-6 mb-8">
      <h2 className="text-lg font-semibold mb-4">Log an Event</h2>
      <div className="mb-4">
        <input
          type="text"
          placeholder="Optional note..."
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
      </div>
      <div className="flex gap-3">
        <button
          onClick={() => onLog('poop')}
          disabled={submitting}
          className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold rounded-xl px-4 py-3 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          💩 Pooped!
        </button>
        <button
          onClick={() => onLog('feed')}
          disabled={submitting}
          className="flex-1 bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white font-semibold rounded-xl px-4 py-3 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          🍖 Fed!
        </button>
      </div>
    </section>
  );
}
