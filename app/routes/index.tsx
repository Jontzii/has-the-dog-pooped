import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import type { Entry } from "@prisma/client";
import { addEntry, getEntries } from "../server/entries";

export const Route = createFileRoute("/")({
  loader: () => getEntries(),
  component: HomePage,
});

function formatDate(date: Date | string) {
  return new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function HomePage() {
  const entries = Route.useLoaderData();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [note, setNote] = useState("");

  async function handleAdd(type: "poop" | "feed") {
    setSubmitting(true);
    try {
      await addEntry({ data: { type, note: note.trim() || undefined } });
      setNote("");
      await router.invalidate();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-lg mx-auto px-4 py-10">
      <header className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-2">🐾 Has the Dog Pooped?</h1>
        <p className="text-gray-500 text-sm">
          Track your dog's bathroom breaks and feeding schedule.
        </p>
      </header>

      {/* Action buttons */}
      <section className="bg-white rounded-2xl shadow p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4">Log an Event</h2>
        <div className="mb-4">
          <input
            type="text"
            placeholder="Optional note..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => handleAdd("poop")}
            disabled={submitting}
            className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold rounded-xl px-4 py-3 transition-colors"
          >
            💩 Pooped!
          </button>
          <button
            onClick={() => handleAdd("feed")}
            disabled={submitting}
            className="flex-1 bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white font-semibold rounded-xl px-4 py-3 transition-colors"
          >
            🍖 Fed!
          </button>
        </div>
      </section>

      {/* Recent entries */}
      <section>
        <h2 className="text-lg font-semibold mb-3">Recent Events</h2>
        {entries.length === 0 ? (
          <p className="text-gray-400 text-center py-8">
            No events logged yet. Log the first one above!
          </p>
        ) : (
          <ul className="space-y-3">
            {entries.map((entry: Entry) => (
              <li
                key={entry.id}
                className="bg-white rounded-xl shadow px-4 py-3 flex items-center gap-3"
              >
                <span className="text-2xl">
                  {entry.type === "poop" ? "💩" : "🍖"}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium capitalize">{entry.type}</p>
                  {entry.note && (
                    <p className="text-sm text-gray-500 truncate">{entry.note}</p>
                  )}
                </div>
                <time className="text-xs text-gray-400 shrink-0">
                  {formatDate(entry.createdAt)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
