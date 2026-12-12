import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useBeach, useBeaches } from '../api/beaches';
import type { Beach } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { ArrowRightIcon, LocateIcon, SearchIcon, TideArrowIcon } from '../components/Icons';
import { TideChip } from '../components/TideChip';
import { DIRECTION_LABEL, distanceKm, formatTime, nextExtremes } from '../lib/tides';

type Coords = { lat: number; lon: number };
type BeachWithDistance = { beach: Beach; km: number | null };

const LOCATION_KEY = 'niceshore.location';

function readCoords(): Coords | null {
  try {
    return JSON.parse(localStorage.getItem(LOCATION_KEY) ?? 'null');
  } catch {
    return null;
  }
}

function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

/** "1.2 km", "15 km", "1,240 km" — same rule as the design. */
function formatKm(km: number) {
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km).toLocaleString('en-US')} km`;
}

export default function HomePage() {
  const { user } = useAuth();
  const { data: beaches, isPending, error, refetch } = useBeaches();
  const [query, setQuery] = useState('');
  const [coords, setCoords] = useState<Coords | null>(readCoords);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const firstName = user?.full_name.trim().split(/\s+/)[0] ?? '';

  // Closest first once we know where the user is.
  const sorted = useMemo<BeachWithDistance[]>(() => {
    const list = (beaches ?? []).map((beach) => ({
      beach,
      km: coords ? distanceKm(coords.lat, coords.lon, Number(beach.latitude), Number(beach.longitude)) : null,
    }));
    return coords ? list.sort((a, b) => (a.km ?? 0) - (b.km ?? 0)) : list;
  }, [beaches, coords]);

  const q = query.trim().toLowerCase();
  const nearby = q
    ? sorted.filter(({ beach }) => beach.name.toLowerCase().includes(q) || beach.description.toLowerCase().includes(q))
    : sorted.slice(0, 3);
  // Featured: the first beach with live tides that isn't already in the grid above.
  const featured = sorted.slice(3).find(({ beach }) => beach.tide_prediction) ?? sorted[0];

  function handleUseLocation() {
    if (!('geolocation' in navigator)) {
      setLocationError('Your browser can’t share its location.');
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        localStorage.setItem(LOCATION_KEY, JSON.stringify(next));
        setCoords(next);
        setLocating(false);
      },
      () => {
        setLocationError('Location access is off. Allow it from the icon in your browser’s address bar, then try again.');
        setLocating(false);
      },
      { timeout: 10_000 },
    );
  }

  function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    document.getElementById('home-nearby')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-16 px-6 pt-12 pb-24">
      {/* Greeting + search */}
      <section className="flex flex-col gap-8 rounded-3xl bg-sand p-[clamp(32px,5vw,64px)]">
        <div className="flex max-w-[760px] flex-col gap-2">
          <p className="m-0 text-lg leading-7">
            {greeting()}
            {firstName && `, ${firstName}`}
          </p>
          <h1 className="m-0 text-[clamp(32px,4vw,48px)] leading-[1.17] font-bold tracking-[-0.02em] text-ocean">
            Where are you heading today?
          </h1>
        </div>

        <form role="search" onSubmit={onSearch} className="flex flex-wrap gap-3">
          <label htmlFor="home-search" className="sr-only">Search beaches</label>
          <div className="relative min-w-0 flex-[1_1_360px]">
            <SearchIcon className="pointer-events-none absolute top-[15px] left-4" />
            <input
              id="home-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search beaches or towns"
              className="h-13 w-full rounded-xl border border-outline bg-white pr-4 pl-[50px] text-base text-deep placeholder:text-placeholder focus:border-surf focus:shadow-focus focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleUseLocation}
            disabled={locating}
            aria-busy={locating}
            className="flex h-13 flex-none items-center justify-center gap-2 rounded-xl border-[1.5px] border-surf bg-white px-5 text-base leading-5 font-semibold text-ocean disabled:opacity-70">
            <LocateIcon />
            {locating ? 'Finding you…' : 'Use my location'}
          </button>
          <button
            type="submit"
            className="flex h-13 flex-none items-center justify-center rounded-xl bg-ocean px-7 text-base leading-5 font-semibold text-white">
            Search
          </button>
        </form>

        {locationError && (
          <p role="alert" className="-mt-4 m-0 text-sm leading-5 text-[#ba1a1a]">{locationError}</p>
        )}
      </section>

      {/* Nearby beaches */}
      <section aria-labelledby="home-nearby" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="home-nearby" className="m-0 text-[30px] leading-[38px] font-semibold text-ocean">
            {q ? `Results for “${query.trim()}”` : 'Nearby beaches'}
          </h2>
          <Link to="/explore" className="inline-flex min-h-11 items-center gap-1 text-base leading-5 font-semibold text-sea hover:text-ocean">
            See all beaches
            <ArrowRightIcon />
          </Link>
        </div>

        {isPending ? (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : error ? (
          <div role="alert" className="flex flex-wrap items-center gap-4 rounded-3xl bg-sand p-8">
            <p className="m-0">{error.message}</p>
            <button onClick={() => refetch()} className="font-semibold text-sea hover:text-ocean">Try again</button>
          </div>
        ) : nearby.length === 0 ? (
          <p className="m-0 rounded-3xl bg-sand p-8 text-center">
            {sorted.length === 0 ? 'No beaches have been added yet.' : `No beaches match “${query.trim()}”.`}
          </p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-6">
            {nearby.map(({ beach, km }) => (
              <BeachCard key={beach.id} beach={beach} km={km} />
            ))}
          </div>
        )}
      </section>

      {/* Featured beach */}
      {featured && !q && (
        <section aria-labelledby="home-featured" className="flex flex-col gap-6">
          <h2 id="home-featured" className="m-0 text-[30px] leading-[38px] font-semibold text-ocean">Featured beach</h2>
          <FeaturedBeach beach={featured.beach} />
        </section>
      )}
    </main>
  );
}

function BeachImage({ beach, className }: { beach: Beach; className: string }) {
  return beach.image_url ? (
    <img src={beach.image_url} alt={`Photo of ${beach.name}`} className={`block object-cover ${className}`} />
  ) : (
    <div aria-hidden="true" className={`bg-foam ${className}`} />
  );
}

function BeachCard({ beach, km }: BeachWithDistance) {
  const tide = beach.tide_prediction;
  return (
    <Link to={`/beach/${beach.id}`} className="flex flex-col overflow-hidden rounded-3xl bg-white text-ink shadow-card">
      <BeachImage beach={beach} className="h-55 w-full" />
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="m-0 text-[22px] leading-7 font-bold text-ocean">{beach.name}</h3>
          {km !== null && <span className="text-sm leading-5 font-semibold whitespace-nowrap">{formatKm(km)}</span>}
        </div>
        <div className="flex items-center justify-between border-t border-mist pt-4">
          {tide ? (
            <>
              <span className="text-lg leading-7 font-bold text-ocean">{tide.current_height.toFixed(1)} m</span>
              <TideChip direction={tide.direction} />
            </>
          ) : (
            <span className="text-sm leading-5">Live tide unavailable</span>
          )}
        </div>
      </div>
    </Link>
  );
}

function FeaturedBeach({ beach }: { beach: Beach }) {
  // The list has no high/low times, so load this beach's tide table (cached by React Query).
  const { data, isPending } = useBeach(beach.id);
  const next = data ? nextExtremes(data.tides) : null;
  const tide = beach.tide_prediction;

  const extreme = (e: { date: string; height: number } | undefined) =>
    e ? `${formatTime(e.date, beach.timezone)} · ${e.height.toFixed(1)} m` : isPending ? '…' : '—';

  return (
    <article className="grid grid-cols-[repeat(auto-fit,minmax(min(440px,100%),1fr))] overflow-hidden rounded-3xl bg-white shadow-card">
      <BeachImage beach={beach} className="h-full min-h-80 w-full" />
      <div className="flex flex-col gap-6 p-[clamp(24px,4vw,48px)]">
        <h3 className="m-0 text-[30px] leading-[38px] font-bold text-ocean">
          <Link to={`/beach/${beach.id}`} className="hover:text-sea">{beach.name}</Link>
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1 rounded-2xl bg-sand p-5">
            <p className="m-0 text-xs leading-4 font-bold tracking-[0.05em] uppercase">Current tide</p>
            <p className="m-0 flex items-center gap-2 text-[30px] leading-[38px] font-bold text-ocean">
              {tide ? `${tide.current_height.toFixed(1)} m` : '—'}
              {tide && <TideArrowIcon direction={tide.direction} size={22} label={DIRECTION_LABEL[tide.direction]} />}
            </p>
          </div>
          <div className="flex flex-col gap-1 rounded-2xl bg-sand p-5">
            <p className="m-0 text-xs leading-4 font-bold tracking-[0.05em] uppercase">Beach status</p>
            <p className="m-0 text-[30px] leading-[38px] font-bold text-ocean capitalize">{beach.status || '—'}</p>
          </div>
        </div>

        <dl className="m-0 flex flex-col gap-3 border-t border-mist pt-5">
          <div className="flex justify-between gap-3">
            <dt className="text-base leading-6">Next high tide</dt>
            <dd className="m-0 text-base leading-6 font-semibold text-ocean">{extreme(next?.high)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-base leading-6">Next low tide</dt>
            <dd className="m-0 text-base leading-6 font-semibold text-ocean">{extreme(next?.low)}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

function CardSkeleton() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-3xl bg-white shadow-card">
      <div className="h-55 animate-pulse bg-sand" />
      <div className="flex flex-col gap-4 p-6">
        <div className="h-7 w-2/3 animate-pulse rounded-lg bg-sand" />
        <div className="h-7 animate-pulse rounded-lg bg-sand" />
      </div>
    </div>
  );
}