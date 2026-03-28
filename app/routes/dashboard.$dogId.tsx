import { createFileRoute, useRouter, useNavigate } from '@tanstack/react-router';
import { useState, useEffect, useCallback } from 'react';
import type { Entry } from '@prisma/client';
import { addEntry, getEntries } from '../server/entries';
import { addFeedingEntry } from '../server/feeding';
import type { FoodType } from '../server/feeding';
import { getDogsForUser } from '../server/dogs';
import { useUser } from '~/lib/user-context';
import type { DogOption } from '~/lib/dog-context';
import { DogSelector } from '~/components/DogSelector';
import { DogHeader } from '~/components/DogHeader';
import { LogEventForm } from '~/components/LogEventForm';
import { EntryList } from '~/components/EntryList';
import { FeedingForm } from '~/components/FeedingForm';
import { FeedingList } from '~/components/FeedingList';
import { CreateDogModal } from '~/components/CreateDogModal';
import { SettingsPanel } from '~/components/SettingsPanel';
import { JoinDogModal } from '~/components/JoinDogModal';

type Tab = 'poop' | 'feeding';

export const Route = createFileRoute('/dashboard/$dogId')({
  validateSearch: (search: Record<string, unknown>) => ({
    tab: (search.tab === 'feeding' ? 'feeding' : 'poop') as Tab,
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const router = useRouter();
  const navigate = useNavigate({ from: '/dashboard/$dogId' });
  const { dogId } = Route.useParams();
  const { tab } = Route.useSearch();
  const { userId, hydrated, clearUser } = useUser();

  const [dogs, setDogs] = useState<DogOption[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [note, setNote] = useState('');
  const [showCreateDog, setShowCreateDog] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showJoinDog, setShowJoinDog] = useState(false);
  const [loadingDogs, setLoadingDogs] = useState(false);
  const [feedingRefreshKey, setFeedingRefreshKey] = useState(0);

  // Redirect to onboarding once we know user is not authenticated
  useEffect(() => {
    if (hydrated && userId === null) {
      void navigate({ to: '/', replace: true });
    }
  }, [hydrated, userId, navigate]);

  // Load dogs when userId is known
  const loadDogs = useCallback(async () => {
    if (!userId) return;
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

  // After dogs load: validate dogId access, redirect if not accessible
  useEffect(() => {
    if (loadingDogs || !userId || dogs.length === 0) return;
    const hasAccess = dogs.some((d) => d.id === dogId);
    if (!hasAccess) {
      void navigate({
        to: '/dashboard/$dogId',
        params: { dogId: dogs[0].id },
        replace: true,
      });
    }
  }, [dogs, dogId, loadingDogs, userId, navigate]);

  // Load entries whenever dogId changes
  const loadEntries = useCallback(async () => {
    const data = await getEntries({ data: { dogId } });
    setEntries(data as Entry[]);
  }, [dogId]);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  const activeDog = dogs.find((d) => d.id === dogId) ?? null;

  async function handleAdd(type: 'poop' | 'feed') {
    setSubmitting(true);
    try {
      await addEntry({
        data: {
          type,
          note: note.trim() || undefined,
          dogId: activeDog?.id,
        },
      });
      setNote('');
      await router.invalidate();
      await loadEntries();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddFeeding(data: {
    amountGrams: number;
    foodType: FoodType;
    note?: string;
    givenAt: string;
  }) {
    if (!activeDog || !userId) return;
    setSubmitting(true);
    try {
      await addFeedingEntry({
        data: {
          dogId: activeDog.id,
          userId,
          amountGrams: data.amountGrams,
          foodType: data.foodType,
          note: data.note,
          givenAt: data.givenAt,
        },
      });
      setFeedingRefreshKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  }

  function handleDogDeleted() {
    setShowSettings(false);
    const remaining = dogs.filter((d) => d.id !== dogId);
    setDogs(remaining);
    if (remaining.length > 0) {
      void navigate({ to: '/dashboard/$dogId', params: { dogId: remaining[0].id }, replace: true });
    } else {
      void navigate({ to: '/', replace: true });
    }
  }

  function handleDogCreated(dog: DogOption) {
    setShowCreateDog(false);
    setDogs((prev) => [...prev, dog]);
    void navigate({
      to: '/dashboard/$dogId',
      params: { dogId: dog.id },
    });
  }

  function handleSelectDog(dog: DogOption) {
    void navigate({ to: '/dashboard/$dogId', params: { dogId: dog.id } });
  }

  async function handleDogJoined(joinedDogId: string) {
    setShowJoinDog(false);
    await loadDogs();
    void navigate({ to: '/dashboard/$dogId', params: { dogId: joinedDogId } });
  }

  // Show loading while auth state or dogs are being resolved
  if (!hydrated || (loadingDogs && dogs.length === 0)) {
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
        <p className="text-gray-500 text-sm">Track your dog's bathroom breaks and feeding schedule.</p>
      </header>

      <DogSelector
        dogs={dogs}
        activeDog={activeDog}
        onSelect={handleSelectDog}
        onCreateNew={() => setShowCreateDog(true)}
        onJoinWithCode={() => setShowJoinDog(true)}
        onSignOut={async () => {
          await clearUser();
          setDogs([]);
          setEntries([]);
          void navigate({ to: '/', replace: true });
        }}
      />

      {activeDog ? (
        <>
          <DogHeader dog={activeDog} onOpenSettings={() => setShowSettings(true)} />

          {/* Tab navigation */}
          <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">
            <button
              onClick={() => void navigate({ search: { tab: 'poop' } })}
              className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                tab === 'poop' ? 'bg-amber-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              💩 Poop Log
            </button>
            <button
              onClick={() => void navigate({ search: { tab: 'feeding' } })}
              className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                tab === 'feeding' ? 'bg-green-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              🍖 Feeding
            </button>
          </div>

          {tab === 'poop' ? (
            <>
              <LogEventForm
                note={note}
                onNoteChange={setNote}
                onLog={(type) => void handleAdd(type)}
                submitting={submitting}
              />
              <EntryList entries={entries} />
            </>
          ) : (
            <>
              <FeedingForm onSubmit={(data) => void handleAddFeeding(data)} submitting={submitting} />
              <FeedingList dogId={dogId} refreshKey={feedingRefreshKey} />
            </>
          )}
        </>
      ) : (
        <div className="text-center py-16">
          <p className="text-gray-400 mb-4">You have no dogs yet. Add one or join with an invite code!</p>
          <div className="flex flex-col gap-3 items-center">
            <button
              onClick={() => setShowCreateDog(true)}
              className="bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl px-6 py-3 w-full max-w-xs transition-colors"
            >
              🐶 Add a Dog
            </button>
            <button
              onClick={() => setShowJoinDog(true)}
              className="border border-amber-400 hover:bg-amber-50 text-amber-700 font-semibold rounded-xl px-6 py-3 w-full max-w-xs transition-colors"
            >
              🔗 Join with Invite Code
            </button>
          </div>
        </div>
      )}

      {showCreateDog && userId && (
        <CreateDogModal userId={userId} onCreated={handleDogCreated} onClose={() => setShowCreateDog(false)} />
      )}

      {showSettings && activeDog && userId && (
        <SettingsPanel
          dog={activeDog}
          userId={userId}
          onClose={() => setShowSettings(false)}
          onDogDeleted={handleDogDeleted}
        />
      )}

      {showJoinDog && userId && (
        <JoinDogModal
          userId={userId}
          onJoined={(joinedDogId) => void handleDogJoined(joinedDogId)}
          onClose={() => setShowJoinDog(false)}
        />
      )}
    </main>
  );
}
