import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, useEffect, useCallback } from 'react';
import { getDogsForUser } from '../server/dogs';
import { useUser } from '~/lib/user-context';
import type { DogOption } from '~/lib/dog-context';
import { OnboardingScreen } from '~/components/OnboardingScreen';
import { CreateDogModal } from '~/components/CreateDogModal';
import { JoinDogModal } from '~/components/JoinDogModal';

export const Route = createFileRoute('/')({
  component: IndexPage,
});

function IndexPage() {
  const navigate = useNavigate({ from: '/' });
  const { userId, userName, userPicture, hydrated, clearUser } = useUser();
  const [loading, setLoading] = useState(false);
  const [showCreateDog, setShowCreateDog] = useState(false);
  const [showJoinDog, setShowJoinDog] = useState(false);

  // Load dogs and redirect to first one if the user is already logged in
  const loadAndRedirect = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await getDogsForUser({ data: { userId } });
      const dogList = data as DogOption[];
      if (dogList.length > 0) {
        void navigate({
          to: '/dashboard/$dogId',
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
      <div className="flex justify-between items-center mb-6">
        <span className="flex items-center gap-2 text-sm text-gray-500">
          {userPicture && (
            <img
              src={userPicture}
              alt={userName ?? ''}
              className="w-6 h-6 rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
          )}
          <span>
            Hi, <strong>{userName}</strong>!
          </span>
        </span>
        <button
          onClick={() => void clearUser()}
          className="text-xs text-gray-400 hover:text-gray-600 underline"
        >
          Sign out
        </button>
      </div>
      <p className="text-gray-400 mb-4">You have no dogs yet. Add one or join with an invite code!</p>
      <div className="flex flex-col gap-3 items-center">
        <button
          onClick={() => setShowCreateDog(true)}
          className="bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl px-6 py-3 w-full max-w-xs transition-colors cursor-pointer"
        >
          🐶 Add a Dog
        </button>
        <button
          onClick={() => setShowJoinDog(true)}
          className="border border-amber-400 hover:bg-amber-50 text-amber-700 font-semibold rounded-xl px-6 py-3 w-full max-w-xs transition-colors cursor-pointer"
        >
          🔗 Join with Invite Code
        </button>
      </div>
      {showCreateDog && userId && (
        <CreateDogModal
          userId={userId}
          onCreated={(dog) => {
            void navigate({
              to: '/dashboard/$dogId',
              params: { dogId: dog.id },
            });
          }}
          onClose={() => setShowCreateDog(false)}
        />
      )}
      {showJoinDog && userId && (
        <JoinDogModal
          userId={userId}
          onJoined={(dogId) => {
            void navigate({
              to: '/dashboard/$dogId',
              params: { dogId },
            });
          }}
          onClose={() => setShowJoinDog(false)}
        />
      )}
    </main>
  );
}
