import { useState } from 'react';
import { getOrCreateUser } from '~/server/users';
import { useUser } from '~/lib/user-context';

export function OnboardingScreen() {
  const { setUser } = useUser();
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const user = await getOrCreateUser({ data: { name: name.trim() } });
      setUser(user.id, user.name);
    } catch {
      setError('Something went wrong. Please try again.');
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
          {submitting ? 'Loading…' : 'Continue →'}
        </button>
      </form>
    </main>
  );
}
