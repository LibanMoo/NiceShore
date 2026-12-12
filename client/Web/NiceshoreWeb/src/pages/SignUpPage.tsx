import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/useAuth';
import { CalendarIcon, EyeIcon, EyeOffIcon, LockIcon, MailIcon, PersonIcon } from '../components/Icons';
import { LogoMark } from '../components/Logo';
import { TextField } from '../components/TextField';

/** Today as YYYY-MM-DD in the user's own timezone (the max for the date picker). */
function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Same rules as the server's SignupRequest, so users see a clear message instead of a validator error. */
function validate(fullName: string, password: string, dob: string) {
  if (fullName.length < 2) return 'Enter your full name.';
  if (password.length < 8) return 'Your password needs at least 8 characters.';
  if (password.length > 72) return 'Your password can be at most 72 characters.';
  if (!dob) return 'Enter your date of birth.';
  if (dob > todayIso()) return 'Your date of birth can’t be in the future.';
  return null;
}

export default function SignUpPage() {
  const { signUp } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [createdButSignedOut, setCreatedButSignedOut] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const full_name = String(form.get('full_name')).trim();
    const email = String(form.get('email')).trim();
    const password = String(form.get('password'));
    const dob = String(form.get('dob')); // <input type="date"> gives YYYY-MM-DD, the format the API wants

    const problem = validate(full_name, password, dob);
    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const signedIn = await signUp({ full_name, email, password, dob });
      // signedIn: <GuestOnly> sends the user on. Otherwise the account exists but they must log in.
      if (!signedIn) setCreatedButSignedOut(true);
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
          <p className="m-0 text-5xl leading-14 font-bold tracking-[-0.02em]">Save the beaches you love.</p>
          <p className="m-0 text-lg leading-7 text-foam">
            One account keeps your saved beaches and tide alerts in sync on your phone and on the web.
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
            <h1 className="m-0 text-[32px] leading-10 font-bold tracking-[-0.01em] text-ocean">Create your account</h1>
            <p className="m-0 text-base leading-6">Save your favourite beaches and get tide alerts.</p>
          </div>

          {createdButSignedOut ? (
            <div role="status" className="flex flex-col gap-4 rounded-3xl bg-sand p-8">
              <p className="m-0 text-lg leading-7 font-semibold text-ocean">Your account is ready.</p>
              <p className="m-0">Log in with your email and password to continue.</p>
              <Link
                to="/login"
                className="flex h-13 items-center justify-center rounded-xl bg-ocean text-base leading-5 font-semibold text-white">
                Log in
              </Link>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
              <TextField
                id="signup-name"
                name="full_name"
                type="text"
                required
                autoComplete="name"
                label="Full name"
                placeholder="Your full name"
                icon={<PersonIcon />}
              />
              <TextField
                id="signup-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                label="Email address"
                placeholder="you@example.com"
                icon={<MailIcon />}
              />
              <div className="flex flex-col gap-2">
                <TextField
                  id="signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  aria-describedby="signup-password-hint"
                  label="Password"
                  placeholder="Create a password"
                  icon={<LockIcon />}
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
                <p id="signup-password-hint" className="m-0 text-sm leading-5">
                  At least 8 characters.
                </p>
              </div>
              <TextField
                id="signup-dob"
                name="dob"
                type="date"
                required
                max={todayIso()}
                autoComplete="bday"
                label="Date of birth"
                icon={<CalendarIcon />}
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
                {busy ? 'Creating your account…' : 'Create account'}
              </button>
            </form>
          )}

          <p className="m-0 flex flex-wrap items-center gap-1 text-base leading-6">
            Already have an account?
            <Link to="/login" className="inline-flex min-h-11 items-center font-semibold text-sea underline hover:text-ocean">
              Log in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}