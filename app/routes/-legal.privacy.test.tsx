import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PrivacyPolicyPage } from './legal.privacy';

vi.mock('@tanstack/react-router', () => ({
  createFileRoute: () => (opts: unknown) => opts,
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

describe('PrivacyPolicyPage', () => {
  it('renders the page heading', () => {
    render(<PrivacyPolicyPage />);
    expect(screen.getByRole('heading', { level: 1, name: /privacy policy/i })).toBeInTheDocument();
  });

  it('renders a back-to-home link', () => {
    render(<PrivacyPolicyPage />);
    expect(screen.getByRole('link', { name: /back to home/i })).toBeInTheDocument();
  });

  it('renders all required privacy policy sections', () => {
    render(<PrivacyPolicyPage />);
    expect(screen.getByText(/introduction/i)).toBeInTheDocument();
    expect(screen.getAllByText(/data controller/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/personal data we collect/i)).toBeInTheDocument();
    expect(screen.getByText(/your rights/i)).toBeInTheDocument();
    expect(screen.getByText(/data security/i)).toBeInTheDocument();
    expect(screen.getAllByText(/supervisory authority/i).length).toBeGreaterThan(0);
  });

  it('mentions GDPR', () => {
    render(<PrivacyPolicyPage />);
    expect(screen.getAllByText(/GDPR/).length).toBeGreaterThan(0);
  });

  it('mentions Finland', () => {
    render(<PrivacyPolicyPage />);
    expect(screen.getAllByText(/Finland/).length).toBeGreaterThan(0);
  });
});
