import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PoopItem } from './PoopItem';
import { deletePoopEntry } from '~/server/poop';
import { I18nProvider } from '~/lib/i18n';

vi.mock('~/server/poop', () => ({
  deletePoopEntry: vi.fn(),
}));

vi.mock('~/lib/user-context', () => ({
  useUser: () => ({ userId: 1 }),
}));

const mockEntry = {
  id: 42,
  dogId: 'dog-abc',
  userId: 1,
  poopType: 'firm_normal',
  note: 'Test note',
  occurredAt: new Date('2024-01-15T10:00:00Z'),
  createdAt: new Date('2024-01-15T10:00:00Z'),
  user: { name: 'Alice' },
};

function renderWithProviders(ui: React.ReactElement) {
  return render(<I18nProvider>{ui}</I18nProvider>);
}

describe('PoopItem', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the entry details', () => {
    renderWithProviders(<PoopItem entry={mockEntry} onDelete={vi.fn()} />);
    expect(screen.getByText(/firm.normal/i)).toBeInTheDocument();
    expect(screen.getByText('Test note')).toBeInTheDocument();
    expect(screen.getByText(/Alice/)).toBeInTheDocument();
  });

  it('shows a delete button', () => {
    renderWithProviders(<PoopItem entry={mockEntry} onDelete={vi.fn()} />);
    expect(screen.getByRole('button', { name: /delete entry/i })).toBeInTheDocument();
  });

  it('shows confirmation dialog when delete button is clicked', () => {
    renderWithProviders(<PoopItem entry={mockEntry} onDelete={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /delete entry/i }));
    expect(screen.getByText(/delete this poop entry/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^delete$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  it('hides the confirmation dialog when cancel is clicked', () => {
    renderWithProviders(<PoopItem entry={mockEntry} onDelete={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /delete entry/i }));
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(screen.queryByText(/delete this poop entry/i)).not.toBeInTheDocument();
  });

  it('calls deletePoopEntry and onDelete on confirmation', async () => {
    vi.mocked(deletePoopEntry).mockResolvedValue(undefined);
    const onDelete = vi.fn();
    renderWithProviders(<PoopItem entry={mockEntry} onDelete={onDelete} />);
    fireEvent.click(screen.getByRole('button', { name: /delete entry/i }));
    fireEvent.click(screen.getByRole('button', { name: /^delete$/i }));
    await waitFor(() => {
      expect(deletePoopEntry).toHaveBeenCalledWith({ data: { id: 42, userId: 1 } });
      expect(onDelete).toHaveBeenCalledWith(42);
    });
  });
});
