import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FeedingItem } from './FeedingItem';
import { deleteFeedingEntry } from '~/server/feeding';

vi.mock('~/server/feeding', () => ({
  deleteFeedingEntry: vi.fn(),
}));

vi.mock('~/lib/user-context', () => ({
  useUser: () => ({ userId: 1 }),
}));

const mockEntry = {
  id: 99,
  dogId: 'dog-abc',
  userId: 1,
  amountGrams: 150,
  foodType: 'dry_food',
  note: 'Lunch',
  givenAt: new Date('2024-01-15T12:00:00Z'),
  createdAt: new Date('2024-01-15T12:00:00Z'),
  user: { name: 'Bob' },
};

describe('FeedingItem', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the entry details', () => {
    render(<FeedingItem entry={mockEntry} onDelete={vi.fn()} />);
    expect(screen.getByText('150g')).toBeInTheDocument();
    expect(screen.getByText('Dry Food')).toBeInTheDocument();
    expect(screen.getByText('Lunch')).toBeInTheDocument();
    expect(screen.getByText(/Bob/)).toBeInTheDocument();
  });

  it('shows a delete button', () => {
    render(<FeedingItem entry={mockEntry} onDelete={vi.fn()} />);
    expect(screen.getByRole('button', { name: /delete entry/i })).toBeInTheDocument();
  });

  it('shows confirmation dialog when delete button is clicked', () => {
    render(<FeedingItem entry={mockEntry} onDelete={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /delete entry/i }));
    expect(screen.getByText(/delete this feeding entry/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^delete$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  it('hides the confirmation dialog when cancel is clicked', () => {
    render(<FeedingItem entry={mockEntry} onDelete={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /delete entry/i }));
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(screen.queryByText(/delete this feeding entry/i)).not.toBeInTheDocument();
  });

  it('calls deleteFeedingEntry and onDelete on confirmation', async () => {
    vi.mocked(deleteFeedingEntry).mockResolvedValue(undefined);
    const onDelete = vi.fn();
    render(<FeedingItem entry={mockEntry} onDelete={onDelete} />);
    fireEvent.click(screen.getByRole('button', { name: /delete entry/i }));
    fireEvent.click(screen.getByRole('button', { name: /^delete$/i }));
    await waitFor(() => {
      expect(deleteFeedingEntry).toHaveBeenCalledWith({ data: { id: 99, userId: 1 } });
      expect(onDelete).toHaveBeenCalledWith(99);
    });
  });
});
