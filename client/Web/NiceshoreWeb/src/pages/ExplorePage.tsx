import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useBeaches } from '../api/beaches';
import type { Beach } from '../api/types';
import { BeachImage } from '../components/BeachImage';
import { ArrowRightIcon, MapIcon, SearchIcon } from '../components/Icons';
import { SaveOverlayButton } from '../components/SaveButtons';
import { TideChip } from '../components/TideChip';
import { formatKm, useCoords } from '../lib/location';
import { distanceKm } from '../lib/tides';

type SortId = 'nearby' | 'name' | 'tide';
type Row = { beach: Beach; km: number | null };

const SORTS: { id: SortId; label: string }[] = [
  { id: 'nearby', label: 'Nearby' },
  { id: 'name', label: 'A–Z' },
  { id: 'tide', label: 'Highest tide' },
];

export default function ExplorePage() {
  const { data: beaches, isPending, error, refetch } = useBeaches();
  const { coords, status, locate } = useCoords();
  // Search text and sort live in the URL (?q=…&sort=…), so links and the back button keep them.
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const sort = (params.get('sort') as SortId | null) ?? (coords ? 'nearby' : 'name');

  function update(next: { q?: string; sort?: SortId }) {
    const p = new URLSearchParams(params);
    if (next.q !== undefined) {
      if (next.q) p.set('q', next.q);
      else p.delete('q');
    }
    if (next.sort) p.set('sort', next.sort);
    setParams(p, { replace: true });
  }

  async function pickSort(id: SortId) {
    // "Nearby" needs the user's location: ask for it the first time.
    if (id === 'nearby' && !coords && !(await locate())) return;
    update({ sort: id });
  }

  const rows = useMemo<Row[]>(() => {
    const q = query.trim().toLowerCase();
    const list = (beaches ?? [])
      .filter((b) => !q || b.name.toLowerCase().includes(q) || b.description.toLowerCase().includes(q))
      .map((beach) => ({
        beach,
        km: coords ? distanceKm(coords.lat, coords.lon, Number(beach.latitude), Number(beach.longitude)) : null,
      }));
    if (sort === 'nearby' && coords) list.sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
    if (sort === 'name') list.sort((a, b) => a.beach.name.localeCompare(b.beach.name));
    if (sort === 'tide') {
      list.sort((a, b) => (b.beach.tide_prediction?.current_height ?? -Infinity) - (a.beach.tide_prediction?.current_height ?? -Infinity));
    }
    return list;
  }, [beaches, coords, query, sort]);

  const count = rows.length;
  const subtitle = isPending
    ? 'Loading beaches and live tides…'
    : `${count} ${count === 1 ? 'beach' : 'beaches'}${query.trim() ? ` matching “${query.trim()}”` : ''}${
        sort === 'nearby' && coords ? ', closest first' : ''
      }`;

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-6 pt-12 pb-24">
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="m-0 text-[clamp(32px,4vw,48px)] leading-[1.17] font-bold tracking-[-0.02em] text-ocean">Explore beaches</h1>
          <p className="m-0 text-lg leading-7" aria-live="polite">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label="Sort beaches" className="flex flex-wrap gap-2">
            {SORTS.map((s) => {
              const active = s.id === sort;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => pickSort(s.id)}
                  disabled={s.id === 'nearby' && status === 'locating'}
                  className={`h-11 rounded-full border px-[18px] text-sm leading-5 whitespace-nowrap ${
                    active ? 'border-surf bg-foam font-bold text-ocean' : 'border-mist bg-white font-semibold text-ink'
                  }`}>
                  {s.id === 'nearby' && status === 'locating' ? 'Finding you…' : s.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-[0_1_520px] flex-wrap gap-3">
            <Link
              to="/map"
              className="inline-flex h-11 flex-none items-center gap-2 rounded-xl border-[1.5px] border-surf bg-white px-4 text-base leading-5 font-semibold text-ocean">
              <MapIcon />
              Map view
            </Link>
            <form role="search" onSubmit={(e) => e.preventDefault()} className="relative min-w-0 flex-[1_1_240px]">
              <label htmlFor="explore-search" className="sr-only">
                Search beaches
              </label>
              <SearchIcon size={20} className="pointer-events-none absolute top-3 left-3.5" />
              <input
                id="explore-search"
                type="search"
                value={query}
                onChange={(e) => update({ q: e.target.value })}
                placeholder="Search beaches or towns"
                className="h-11 w-full rounded-xl border border-outline bg-sand pr-4 pl-11 text-base text-deep placeholder:text-placeholder focus:border-surf focus:shadow-focus focus:outline-none"
              />
            </form>
          </div>
        </div>

        {status === 'denied' && (
          <p role="alert" className="m-0 text-sm leading-5 text-danger">
            Location access is off, so beaches can’t be sorted by distance. Allow it from the icon in your browser’s address bar, then try again.
          </p>
        )}
      </section>

      {isPending ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-6">
          {[0, 1, 2].map((i) => (
            <div key={i} aria-hidden="true" className="overflow-hidden rounded-3xl bg-white shadow-card">
              <div className="h-55 animate-pulse bg-sand" />
              <div className="flex flex-col gap-4 p-6">
                <div className="h-7 w-2/3 animate-pulse rounded-lg bg-sand" />
                <div className="h-11 animate-pulse rounded-lg bg-sand" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="flex flex-wrap items-center gap-4 rounded-3xl bg-sand p-8">
          <p className="m-0">{error.message}</p>
          <button type="button" onClick={() => refetch()} className="font-semibold text-sea hover:text-ocean">
            Try again
          </button>
        </div>
      ) : count === 0 ? (
        <p className="m-0 rounded-3xl bg-sand p-8 text-center">
          {beaches.length === 0 ? 'No beaches have been added yet.' : `No beaches match “${query.trim()}”.`}
        </p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-6">
          {rows.map((row) => (
            <ExploreCard key={row.beach.id} {...row} />
          ))}
        </div>
      )}
    </main>
  );
}

function ExploreCard({ beach, km }: Row) {
  const tide = beach.tide_prediction;
  return (
    <article className="overflow-hidden rounded-3xl bg-white shadow-card">
      <div className="relative h-55">
        <BeachImage beach={beach} className="h-55 w-full" />
        <SaveOverlayButton beach={beach} />
        {tide && (
          <span className="absolute bottom-4 left-4">
            <TideChip direction={tide.direction} variant="overlay" />
          </span>
        )}
      </div>
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="m-0 text-[22px] leading-7 font-bold text-ocean">{beach.name}</h2>
          {km !== null && (
            <span className="inline-flex h-6 flex-none items-center rounded-full bg-sand px-2 text-[13px] leading-4 font-semibold">
              {formatKm(km)}
            </span>
          )}
        </div>
        <div className="flex items-end justify-between border-t border-mist pt-4">
          <div className="flex flex-col gap-1">
            <p className="m-0 text-xs leading-4 font-bold tracking-[0.05em] uppercase">Current tide</p>
            <p className="m-0 text-[22px] leading-7 font-bold text-ocean">{tide ? `${tide.current_height.toFixed(1)} m` : '—'}</p>
          </div>
          <Link
            to={`/beach/${beach.id}`}
            aria-label={`View details for ${beach.name}`}
            className="inline-flex min-h-11 items-center gap-1 text-base leading-5 font-semibold text-sea hover:text-ocean">
            View details
            <ArrowRightIcon />
          </Link>
        </div>
      </div>
    </article>
  );
}