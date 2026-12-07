import { Link, Outlet, useLocation } from 'react-router';
import { useAuth } from '../auth/useAuth';
import { SearchIcon } from './Icons';
import { LogoMark } from './Logo';

// Beach details and the map belong to Explore, so Explore stays highlighted there too.
const NAV = [
  { to: '/', label: 'Home', match: (p: string) => p === '/' },
  { to: '/explore', label: 'Explore', match: (p: string) => /^\/(explore|beach|map)(\/|$)/.test(p) },
  { to: '/saved', label: 'Saved', match: (p: string) => p.startsWith('/saved') },
];

export default function AppLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const onAccountPage = pathname.startsWith('/profile') || pathname.startsWith('/settings');

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-[1100] border-b border-mist bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-3">
          <Link to="/" aria-label="NiceShore home" className="flex min-h-11 items-center gap-2.5">
            <LogoMark />
            <span className="text-[22px] leading-7 font-extrabold tracking-[-0.02em] text-ocean">
              Nice<span className="text-sea">Shore</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="flex flex-wrap gap-1">
            {NAV.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-11 items-center rounded-full px-4 text-base leading-5 ${
                    active ? 'bg-foam font-bold text-ocean' : 'font-semibold text-ink hover:text-ocean'
                  }`}>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/explore" aria-label="Search beaches" className="flex size-11 items-center justify-center rounded-full bg-sand">
              <SearchIcon />
            </Link>
            <Link
              to="/profile"
              aria-label="Your profile"
              aria-current={pathname.startsWith('/profile') ? 'page' : undefined}
              className={`flex size-11 items-center justify-center rounded-full bg-foam text-base font-bold text-ocean ${
                onAccountPage ? 'shadow-[0_0_0_2px_#FFFFFF,0_0_0_4px_#00BFFF]' : ''
              }`}>
              {user?.full_name.trim().charAt(0).toUpperCase()}
            </Link>
          </div>
        </div>
      </header>

      <Outlet />
    </div>
  );
}