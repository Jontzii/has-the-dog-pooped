import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { DashboardPage } from './dashboard.$dogId';
import { getDogsForUser } from '../server/dogs';

vi.mock('@tanstack/react-router', () => ({
  createFileRoute: () => (opts: unknown) => ({
    ...(opts as object),
    useParams: () => ({ dogId: 'dog-abc' }),
    useSearch: () => ({ tab: 'poop' as const }),
  }),
  useNavigate: () => () => Promise.resolve(),
}));

vi.mock('~/lib/user-context', () => ({
  useUser: () => ({
    userId: 1,
    hydrated: true,
    clearUser: async () => {},
    userName: 'Test User',
    userPicture: null,
  }),
}));

vi.mock('../server/dogs', () => ({
  getDogsForUser: vi.fn(),
}));
vi.mock('../server/poop', () => ({ addPoopEntry: vi.fn() }));
vi.mock('../server/feeding', () => ({ addFeedingEntry: vi.fn() }));

vi.mock('~/components/DogSelector', () => ({ DogSelector: () => null }));
vi.mock('~/components/DogHeader', () => ({ DogHeader: () => null }));
vi.mock('~/components/PoopForm', () => ({ PoopForm: () => null }));
vi.mock('~/components/PoopList', () => ({ PoopList: () => null }));
vi.mock('~/components/FeedingForm', () => ({ FeedingForm: () => null }));
vi.mock('~/components/FeedingList', () => ({ FeedingList: () => null }));
vi.mock('~/components/CreateDogModal', () => ({ CreateDogModal: () => null }));
vi.mock('~/components/SettingsPanel', () => ({ SettingsPanel: () => null }));
vi.mock('~/components/JoinDogModal', () => ({ JoinDogModal: () => null }));

describe('DashboardPage heading', () => {
  beforeEach(() => {
    vi.mocked(getDogsForUser).mockResolvedValue([{ id: 'dog-abc', name: 'Buddy', role: 'ADMIN' }]);
  });

  it("shows the dog's name in the heading when a dog is selected", async () => {
    render(<DashboardPage />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Has Buddy Pooped?');
    });
  });

  it('falls back to "the Dog" in the heading when no dog is selected', async () => {
    vi.mocked(getDogsForUser).mockResolvedValue([]);
    render(<DashboardPage />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Has the Dog Pooped?');
    });
  });
});
