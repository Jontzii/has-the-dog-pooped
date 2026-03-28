import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import { getOrCreateUser } from "../server/users";
import { getDogsForUser, createDog } from "../server/dogs";
import { useUser } from "~/lib/user-context";
import type { DogOption } from "~/lib/dog-context";

export const Route = createFileRoute("/")({
  component: IndexPage,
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

// ─── Index Page ────────────────────────────────────────────────────────────────

function IndexPage() {
  const navigate = useNavigate({ from: "/" });
  const { userId, hydrated } = useUser();
  const [loading, setLoading] = useState(false);
  const [showCreateDog, setShowCreateDog] = useState(false);

  // Load dogs and redirect to first one if the user is already logged in
  const loadAndRedirect = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await getDogsForUser({ data: { userId } });
      const dogList = data as DogOption[];
      if (dogList.length > 0) {
        void navigate({
          to: "/dashboard/$dogId",
          params: { dogId: dogList[0].id },
          replace: true,
        });
      }
    } finally {
      setLoading(false);
    }
  }, [userId, navigate]);

  useEffect(() => {
    void loadAndRedirect();
  }, [loadAndRedirect]);

  // Wait until localStorage is read before deciding what to show
  if (!hydrated || loading) {
    return (
      <main className="max-w-lg mx-auto px-4 py-20 text-center">
        <p className="text-gray-400">Loading…</p>
      </main>
    );
  }

  if (userId === null) {
    return <OnboardingScreen />;
  }

  // User is logged in but has no dogs yet
  return (
    <main className="max-w-lg mx-auto px-4 py-20 text-center">
      <h1 className="text-4xl font-bold mb-6">🐾 Has the Dog Pooped?</h1>
      <p className="text-gray-400 mb-4">
        You have no dogs yet. Add one to get started!
      </p>
      <button
        onClick={() => setShowCreateDog(true)}
        className="bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl px-6 py-3 transition-colors"
      >
        🐶 Add a Dog
      </button>
      {showCreateDog && userId && (
        <CreateDogModal
          userId={userId}
          onCreated={(dog) => {
            void navigate({
              to: "/dashboard/$dogId",
              params: { dogId: dog.id },
            });
          }}
          onClose={() => setShowCreateDog(false)}
        />
      )}
    </main>
  );
}
