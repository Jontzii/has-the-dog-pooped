import {
  createFileRoute,
  useRouter,
  useNavigate,
} from "@tanstack/react-router";
import { useState, useEffect, useCallback, useRef } from "react";
import type { Entry } from "@prisma/client";
import { addEntry, getEntries } from "../server/entries";
import { getOrCreateUser } from "../server/users";
import {
  getDogsForUser,
  createDog,
  getDogMembers,
  addDogMember,
  removeDogMember,
  updateMemberRole,
} from "../server/dogs";
import { formatDate } from "~/lib/utils";
import { useUser } from "~/lib/user-context";
import type { DogOption } from "~/lib/dog-context";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => {
    const n = Number(search.dogId);
    return { dogId: Number.isNaN(n) || n <= 0 ? undefined : n };
  },
  component: HomePage,
});

// ─── Onboarding ─────────────────────────────────────────────────────────────

function OnboardingScreen() {
  const { setUser } = useUser();
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const user = await getOrCreateUser({ data: { name: name.trim() } });
      setUser(user.id, user.name);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-sm mx-auto px-4 py-20 text-center">
      <h1 className="text-4xl font-bold mb-3">🐾 Has the Dog Pooped?</h1>
      <p className="text-gray-500 mb-8">Enter your name to get started.</p>
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-6">
        <input
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
        <button
          type="submit"
          disabled={submitting || !name.trim()}
          className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold rounded-xl px-4 py-3 transition-colors"
        >
          {submitting ? "Loading…" : "Continue →"}
        </button>
      </form>
    </main>
  );
}

// ─── Dog Selector ────────────────────────────────────────────────────────────

interface DogSelectorProps {
  dogs: DogOption[];
  activeDog: DogOption | null;
  onSelect: (dog: DogOption) => void;
  onCreateNew: () => void;
  userName: string;
  onSignOut: () => void;
}

function DogSelector({
  dogs,
  activeDog,
  onSelect,
  onCreateNew,
  userName,
  onSignOut,
}: DogSelectorProps) {
  return (
    <div className="flex items-center gap-2 mb-8 flex-wrap">
      <span className="text-sm text-gray-500 shrink-0">
        Hi, <strong>{userName}</strong>!
      </span>
      <div className="flex-1 flex items-center gap-2 flex-wrap">
        {dogs.length > 0 ? (
          <select
            value={activeDog?.id ?? ""}
            onChange={(e) => {
              const dog = dogs.find((d) => d.id === Number(e.target.value));
              if (dog) onSelect(dog);
            }}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            {dogs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} {d.role === "ADMIN" ? "⭐" : ""}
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
      </div>
      <button
        onClick={onSignOut}
        className="text-xs text-gray-400 hover:text-gray-600 underline shrink-0"
      >
        Sign out
      </button>
    </div>
  );
}

// ─── Create Dog Modal ─────────────────────────────────────────────────────────

interface CreateDogModalProps {
  userId: number;
  onCreated: (dog: DogOption) => void;
  onClose: () => void;
}

function CreateDogModal({ userId, onCreated, onClose }: CreateDogModalProps) {
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const dog = await createDog({ data: { name: name.trim(), userId } });
      onCreated({ id: dog.id, name: dog.name, role: "ADMIN" });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold mb-4">🐶 Add a Dog</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Dog's name"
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
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !name.trim()}
              className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold rounded-xl px-4 py-2 transition-colors"
            >
              {submitting ? "Creating…" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Members Panel ────────────────────────────────────────────────────────────

interface Member {
  id: number;
  userId: number;
  dogId: number;
  role: string;
  user: { id: number; name: string };
}

interface MembersPanelProps {
  dog: DogOption;
  userId: number;
  onClose: () => void;
}

function MembersPanel({ dog, userId, onClose }: MembersPanelProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [addName, setAddName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isAdmin = dog.role === "ADMIN";

  const loadMembers = useCallback(async () => {
    const data = await getDogMembers({ data: { dogId: dog.id } });
    setMembers(data as Member[]);
    setLoading(false);
  }, [dog.id]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!addName.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      await addDogMember({
        data: { dogId: dog.id, userName: addName.trim(), actingUserId: userId },
      });
      setAddName("");
      await loadMembers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add member");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemove(targetUserId: number) {
    try {
      await removeDogMember({
        data: { dogId: dog.id, targetUserId, actingUserId: userId },
      });
      await loadMembers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove member");
    }
  }

  async function handleRoleToggle(targetUserId: number, currentRole: string) {
    const newRole = currentRole === "ADMIN" ? "MEMBER" : "ADMIN";
    try {
      await updateMemberRole({
        data: {
          dogId: dog.id,
          targetUserId,
          role: newRole as "ADMIN" | "MEMBER",
          actingUserId: userId,
        },
      });
      await loadMembers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update role");
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold mb-4">
          👥 Members of {dog.name}
        </h2>

        {loading ? (
          <p className="text-gray-400 text-sm text-center py-4">Loading…</p>
        ) : (
          <ul className="space-y-2 mb-4">
            {members.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between gap-2"
              >
                <span className="text-sm font-medium flex-1 truncate">
                  {m.user.name}
                  {m.userId === userId && (
                    <span className="text-gray-400 ml-1">(you)</span>
                  )}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    m.role === "ADMIN"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {m.role === "ADMIN" ? "⭐ Admin" : "Member"}
                </span>
                {isAdmin && (
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => void handleRoleToggle(m.userId, m.role)}
                      title={
                        m.role === "ADMIN"
                          ? "Downgrade to Member"
                          : "Promote to Admin"
                      }
                      className="text-xs text-blue-500 hover:text-blue-700 underline"
                    >
                      {m.role === "ADMIN" ? "↓" : "↑"}
                    </button>
                    <button
                      onClick={() => void handleRemove(m.userId)}
                      title="Remove member"
                      className="text-xs text-red-400 hover:text-red-600"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {error && (
          <p className="text-red-500 text-xs mb-3 bg-red-50 rounded p-2">
            {error}
          </p>
        )}

        {isAdmin && (
          <form onSubmit={handleAdd} className="flex gap-2 mt-2">
            <input
              type="text"
              placeholder="Add by name…"
              value={addName}
              onChange={(e) => setAddName(e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <button
              type="submit"
              disabled={submitting || !addName.trim()}
              className="bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-sm font-medium rounded-lg px-3 py-1.5 transition-colors"
            >
              Add
            </button>
          </form>
        )}

        <button
          onClick={onClose}
          className="mt-4 w-full border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-xl px-4 py-2 transition-colors text-sm"
        >
          Close
        </button>
      </div>
    </div>
  );
}

// ─── Home Page ────────────────────────────────────────────────────────────────

function HomePage() {
  const router = useRouter();
  const navigate = useNavigate({ from: "/" });
  const { dogId } = Route.useSearch();
  const { userId, userName, clearUser } = useUser();

  const [dogs, setDogs] = useState<DogOption[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [note, setNote] = useState("");
  const [showCreateDog, setShowCreateDog] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  const [loadingDogs, setLoadingDogs] = useState(false);

  // Track whether we've already performed the initial URL dog redirect
  const initialRedirectDone = useRef(false);

  // Derive activeDog from URL param + dogs list
  const activeDog = dogs.find((d) => d.id === dogId) ?? null;

  // Load dogs whenever userId changes
  const loadDogs = useCallback(async () => {
    if (!userId) return;
    initialRedirectDone.current = false;
    setLoadingDogs(true);
    try {
      const data = await getDogsForUser({ data: { userId } });
      setDogs(data as DogOption[]);
    } finally {
      setLoadingDogs(false);
    }
  }, [userId]);

  useEffect(() => {
    void loadDogs();
  }, [loadDogs]);

  // After dogs load: validate URL dogId access and set a default if needed
  useEffect(() => {
    if (loadingDogs || !userId || dogs.length === 0) return;
    if (dogId != null) {
      const hasAccess = dogs.some((d) => d.id === dogId);
      if (!hasAccess) {
        void navigate({
          to: "/",
          search: { dogId: dogs[0].id },
          replace: true,
        });
      }
    } else if (!initialRedirectDone.current) {
      // No dogId in URL — default to first dog (run only once per dog load)
      initialRedirectDone.current = true;
      void navigate({
        to: "/",
        search: { dogId: dogs[0].id },
        replace: true,
      });
    }
  }, [dogs, dogId, loadingDogs, userId, navigate]);

  // Load entries whenever dogId changes
  const loadEntries = useCallback(async () => {
    if (dogId == null) return;
    const data = await getEntries({ data: { dogId } });
    setEntries(data as Entry[]);
  }, [dogId]);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  async function handleAdd(type: "poop" | "feed") {
    setSubmitting(true);
    try {
      await addEntry({
        data: {
          type,
          note: note.trim() || undefined,
          dogId: activeDog?.id,
        },
      });
      setNote("");
      await router.invalidate();
      await loadEntries();
    } finally {
      setSubmitting(false);
    }
  }

  function handleDogCreated(dog: DogOption) {
    setShowCreateDog(false);
    setDogs((prev) => [...prev, dog]);
    void navigate({ to: "/", search: { dogId: dog.id } });
  }

  function handleSelectDog(dog: DogOption) {
    void navigate({ to: "/", search: { dogId: dog.id } });
  }

  // Show onboarding if no user
  if (userId === null) {
    return <OnboardingScreen />;
  }

  // Show loading state while dogs are being fetched initially
  if (loadingDogs && dogs.length === 0) {
    return (
      <main className="max-w-lg mx-auto px-4 py-20 text-center">
        <p className="text-gray-400">Loading…</p>
      </main>
    );
  }

  return (
    <main className="max-w-lg mx-auto px-4 py-10">
      <header className="text-center mb-6">
        <h1 className="text-4xl font-bold mb-2">🐾 Has the Dog Pooped?</h1>
        <p className="text-gray-500 text-sm">
          Track your dog's bathroom breaks and feeding schedule.
        </p>
      </header>

      <DogSelector
        dogs={dogs}
        activeDog={activeDog}
        onSelect={handleSelectDog}
        onCreateNew={() => setShowCreateDog(true)}
        userName={userName ?? ""}
        onSignOut={() => {
          clearUser();
          setDogs([]);
          setEntries([]);
          void navigate({ to: "/", search: {}, replace: true });
        }}
      />

      {activeDog ? (
        <>
          {/* Active dog header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">
              🐶 {activeDog.name}
              {activeDog.role === "ADMIN" && (
                <span className="ml-2 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                  Admin
                </span>
              )}
            </h2>
            <button
              onClick={() => setShowMembers(true)}
              className="text-sm text-gray-500 hover:text-gray-700 underline"
            >
              👥 Members
            </button>
          </div>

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
                onClick={() => void handleAdd("poop")}
                disabled={submitting}
                className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold rounded-xl px-4 py-3 transition-colors"
              >
                💩 Pooped!
              </button>
              <button
                onClick={() => void handleAdd("feed")}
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
                        <p className="text-sm text-gray-500 truncate">
                          {entry.note}
                        </p>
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
        </>
      ) : (
        <div className="text-center py-16">
          <p className="text-gray-400 mb-4">
            You have no dogs yet. Add one to get started!
          </p>
          <button
            onClick={() => setShowCreateDog(true)}
            className="bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl px-6 py-3 transition-colors"
          >
            🐶 Add a Dog
          </button>
        </div>
      )}

      {showCreateDog && userId && (
        <CreateDogModal
          userId={userId}
          onCreated={handleDogCreated}
          onClose={() => setShowCreateDog(false)}
        />
      )}

      {showMembers && activeDog && userId && (
        <MembersPanel
          dog={activeDog}
          userId={userId}
          onClose={() => setShowMembers(false)}
        />
      )}
    </main>
  );
}
