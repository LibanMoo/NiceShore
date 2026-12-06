import { Link, NavLink, Outlet } from 'react-router';
import { useAuth } from '../auth/useAuth';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore', end: false },
  { to: '/saved', label: 'Saved', end: false },
];

export default function AppLayout() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-10 border-b border-mist bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-3">
          <Link to="/" aria-label="NiceShore home" className="flex min-h-11 items-center gap-2.5">
            <LogoMark />
            <span className="text-[22px] font-extrabold tracking-tight text-ocean">
              Nice<span className="text-sea">Shore</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="flex flex-wrap gap-1">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex min-h-11 items-center rounded-full px-4 ${
                    isActive ? 'bg-foam font-bold text-ocean' : 'font-semibold text-ink hover:text-ocean'
                  }`
                }>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/explore" aria-label="Search beaches"
              className="flex size-11 items-center justify-center rounded-full bg-sand">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" stroke="#003366" />
                <path d="m20 20-3.6-3.6" stroke="#00BFFF" />
              </svg>
            </Link>
            <Link to="/profile" aria-label="Your profile"
              className="flex size-11 items-center justify-center rounded-full bg-foam font-bold text-ocean">
              {user?.full_name.charAt(0).toUpperCase()}
            </Link>
          </div>
        </div>
      </header>

      <Outlet />
    </div>
  );
}

function LogoMark() {
  return (
    <svg width="36" height="36" viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#003366" />
      <path d="M14.5 24a9.5 9.5 0 0 1 19 0z" fill="#00BFFF" />
      <path d="M9 24c2.5-2.4 5-2.4 7.5 0s5 2.4 7.5 0 5-2.4 7.5 0 5 2.4 7.5 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path d="M15 31c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}