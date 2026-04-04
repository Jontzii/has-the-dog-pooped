import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, useEffect, useCallback } from 'react';
import { addPoopEntry } from '../server/poop';
import type { PoopType } from '../server/poop';
import { getDogsForUser } from '../server/dogs';
import { useUser } from '~/lib/user-context';
import type { DogOption } from '~/lib/dog-context';
import { DogSelector } from '~/components/DogSelector';
import { DogHeader } from '~/components/DogHeader';
import { PoopForm } from '~/components/PoopForm';
import { PoopList } from '~/components/PoopList';
import { CreateDogModal } from '~/components/CreateDogModal';
import { SettingsPanel } from '~/components/SettingsPanel';
import { JoinDogModal } from '~/components/JoinDogModal';
import { useI18n } from '~/lib/i18n';

export const Route = createFileRoute('/dashboard/$dogId')({
  component: DashboardPage,
});

export function DashboardPage() {
  const navigate = useNavigate({ from: '/dashboard/$dogId' });
  const { dogId } = Route.useParams();
  const { userId, hydrated, clearUser } = useUser();
  const { t } = useI18n();

  const [dogs, setDogs] = useState<DogOption[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [showCreateDog, setShowCreateDog] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showJoinDog, setShowJoinDog] = useState(false);
  const [loadingDogs, setLoadingDogs] = useState(false);
  const [poopRefreshKey, setPoopRefreshKey] = useState(0);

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

  const activeDog = dogs.find((d) => d.id === dogId) ?? null;

  async function handleAddPoop(data: { poopType: PoopType; note?: string; occurredAt: string }) {
    if (!activeDog || !userId) return;
    setSubmitting(true);
    try {
      await addPoopEntry({
        data: {
          dogId: activeDog.id,
          userId,
          poopType: data.poopType,
          note: data.note,
          occurredAt: data.occurredAt,
        },
      });
      setPoopRefreshKey((k) => k + 1);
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
        <p className="text-gray-400">{t('loading')}</p>
      </main>
    );
  }

  return (
    <main className="max-w-lg mx-auto px-4 py-10">
      <header className="text-center mb-6">
        <h1 className="text-4xl font-bold mb-2">
          🐾 {t('hasDogPooped', { name: activeDog?.name ?? 'the Dog' })}
        </h1>
        <p className="text-gray-500 text-sm">{t('trackBathroomBreaks')}</p>
      </header>

      <DogSelector
        onSignOut={async () => {
          await clearUser();
          setDogs([]);
          void navigate({ to: '/', replace: true });
        }}
      />

      {activeDog ? (
        <>
          <DogHeader
            dog={activeDog}
            dogs={dogs}
            onSelectDog={handleSelectDog}
            onOpenSettings={() => setShowSettings(true)}
            onCreateNew={() => setShowCreateDog(true)}
            onJoinWithCode={() => setShowJoinDog(true)}
          />

          <PoopForm onSubmit={(data) => void handleAddPoop(data)} submitting={submitting} />
          <PoopList dogId={dogId} refreshKey={poopRefreshKey} />
        </>
      ) : (
        <div className="text-center py-16">
          <p className="text-gray-400 mb-4">{t('noDogs')}</p>
          <div className="flex flex-col gap-3 items-center">
            <button
              onClick={() => setShowCreateDog(true)}
              className="bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl px-6 py-3 w-full max-w-xs transition-colors"
            >
              {t('addDog')}
            </button>
            <button
              onClick={() => setShowJoinDog(true)}
              className="border border-amber-400 hover:bg-amber-50 text-amber-700 font-semibold rounded-xl px-6 py-3 w-full max-w-xs transition-colors"
            >
              {t('joinWithInviteCode')}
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
