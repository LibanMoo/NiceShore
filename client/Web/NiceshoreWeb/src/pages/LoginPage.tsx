import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/useAuth';

export default function LoginPage() {
  const { signIn } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await signIn(String(form.get('email')), String(form.get('password')));
      // <GuestOnly> redirects once `user` is set.
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Can’t reach the server. Check your connection.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-6">
      <h1 className="text-3xl font-bold text-ocean">Welcome back</h1>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <input name="email" type="email" required autoComplete="email" placeholder="Email"
          className="h-13 rounded-xl border border-outline px-4 focus:border-surf focus:shadow-focus focus:outline-none" />
        <input name="password" type="password" required autoComplete="current-password" placeholder="Password"
          className="h-13 rounded-xl border border-outline px-4 focus:border-surf focus:shadow-focus focus:outline-none" />
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button disabled={busy} className="h-13 rounded-xl bg-ocean font-semibold text-white disabled:opacity-60">
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="text-center">New here? <Link to="/signup" className="font-semibold text-sea">Create an account</Link></p>
    </main>
  );
}