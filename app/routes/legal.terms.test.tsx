import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TermsOfServicePage } from './legal.terms';

vi.mock('@tanstack/react-router', () => ({
  createFileRoute: () => (opts: unknown) => opts,
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

describe('TermsOfServicePage', () => {
  it('renders the page heading', () => {
    render(<TermsOfServicePage />);
    expect(screen.getByRole('heading', { level: 1, name: /terms of service/i })).toBeInTheDocument();
  });

  it('renders a back-to-home link', () => {
    render(<TermsOfServicePage />);
    expect(screen.getByRole('link', { name: /back to home/i })).toBeInTheDocument();
  });

  it('renders all required EU ToS sections', () => {
    render(<TermsOfServicePage />);
    expect(screen.getByText(/introduction/i)).toBeInTheDocument();
    expect(screen.getByText(/eligibility/i)).toBeInTheDocument();
    expect(screen.getByText(/acceptable use/i)).toBeInTheDocument();
    expect(screen.getByText(/privacy and data protection/i)).toBeInTheDocument();
    expect(screen.getByText(/governing law/i)).toBeInTheDocument();
  });

  it('mentions GDPR', () => {
    render(<TermsOfServicePage />);
    expect(screen.getAllByText(/GDPR/).length).toBeGreaterThan(0);
  });
});
