import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/useAuth';
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon } from '../components/Icons';
import { LogoMark } from '../components/Logo';
import { TextField } from '../components/TextField';

export default function LoginPage() {
  const { signIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await signIn(String(form.get('email')).trim(), String(form.get('password')));
      // <GuestOnly> sends the user on once they're signed in.
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Can’t reach the server. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen grid-cols-[repeat(auto-fit,minmax(min(520px,100%),1fr))] bg-white">
      <aside className="flex flex-col justify-between gap-12 overflow-hidden bg-ocean px-[clamp(24px,5vw,72px)] py-14 text-white">
        <Link to="/" aria-label="NiceShore home" className="flex min-h-11 items-center gap-3 self-start">
          <LogoMark size={40} inverted />
          <span className="text-2xl leading-8 font-extrabold tracking-[-0.02em] text-white">
            Nice<span className="text-surf">Shore</span>
          </span>
        </Link>

        <div className="flex max-w-[520px] flex-col gap-4">
          <p className="m-0 text-5xl leading-14 font-bold tracking-[-0.02em]">Know the tide before you go.</p>
          <p className="m-0 text-lg leading-7 text-foam">
            Live tide heights, high and low times, and your saved beaches — on your phone or on the web.
          </p>
        </div>

        <svg viewBox="-4 0 493 120" width="100%" height="120" preserveAspectRatio="none" aria-hidden="true" className="block max-w-[520px]">
          <path d="M0 40c32-24 65-24 97 0s65 24 97 0 65-24 97 0 65 24 97 0 65-24 97 0" fill="none" stroke="#00BFFF" strokeWidth="4" strokeLinecap="round" />
          <path d="M0 78c32-24 65-24 97 0s65 24 97 0 65-24 97 0 65 24 97 0 65-24 97 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </aside>

      <main className="flex items-center justify-center px-6 py-14">
        <div className="flex w-full max-w-[440px] flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="m-0 text-[32px] leading-10 font-bold tracking-[-0.01em] text-ocean">Welcome back</h1>
            <p className="m-0 text-base leading-6">Log in to see your saved beaches and tide alerts.</p>
          </div>

          <form onSubmit={onSubmit} className="flex flex-col gap-5">
            <TextField
              id="login-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              label="Email address"
              placeholder="you@example.com"
              icon={<MailIcon />}
            />
            <TextField
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              label="Password"
              placeholder="Your password"
              icon={<LockIcon />}
              labelAction={
                <button
                  type="button"
                  onClick={() => setError('Password reset isn’t available yet. Contact support to reset your password.')}
                  className="inline-flex min-h-8 items-center text-sm leading-5 font-semibold text-sea hover:text-ocean">
                  Forgot password?
                </button>
              }
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="flex size-11 items-center justify-center rounded-[10px]">
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              }
            />

            {error && (
              <p role="alert" className="m-0 rounded-xl bg-[#ffdad6] px-4 py-3 text-sm leading-5 text-[#93000a]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="mt-1 flex h-13 items-center justify-center rounded-xl bg-ocean text-base leading-5 font-semibold text-white shadow-[0_10px_25px_-5px_rgba(0,51,102,0.08)] disabled:opacity-60">
              {busy ? 'Logging in…' : 'Log in'}
            </button>
          </form>

          <p className="m-0 flex flex-wrap items-center gap-1 text-base leading-6">
            New to NiceShore?
            <Link to="/signup" className="inline-flex min-h-11 items-center font-semibold text-sea underline hover:text-ocean">
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}