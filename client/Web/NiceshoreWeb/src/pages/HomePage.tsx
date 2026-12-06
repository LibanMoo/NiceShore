import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useBeaches } from '../api/beaches';
import type { Beach } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { DIRECTION_LABEL } from '../lib/tides';

export default function HomePage() {
  const { user } = useAuth();
  const { data: beaches, isPending, error, refetch } = useBeaches();
  const [query, setQuery] = useState('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (beaches ?? []).filter((b) => !q || b.name.toLowerCase().includes(q));
  }, [beaches, query]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-16 px-6 pt-12 pb-24">
      <section className="flex flex-col gap-8 rounded-3xl bg-sand p-[clamp(32px,5vw,64px)]">
        <div>
          <p className="text-lg">Hello, {user?.full_name.split(' ')[0]}</p>
          <h1 className="text-[clamp(32px,4vw,48px)] font-bold tracking-tight text-ocean">Where are you heading today?</h1>
        </div>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search beaches"
          aria-label="Search beaches"
          className="h-13 rounded-xl border border-outline bg-white px-4 focus:border-surf focus:shadow-focus focus:outline-none" />
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="text-3xl font-semibold text-ocean">Beaches</h2>
        {isPending ? (
          <p>Loading beaches and live tides…</p>
        ) : error ? (
          <div role="alert" className="flex items-center gap-4">
            <p>{error.message}</p>
            <button onClick={() => refetch()} className="font-semibold text-sea">Try again</button>
          </div>
        ) : shown.length === 0 ? (
          <p>{beaches.length === 0 ? 'No beaches have been added yet.' : `No beaches match “${query}”.`}</p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-6">
            {shown.map((b) => <BeachCard key={b.id} beach={b} />)}
          </div>
        )}
      </section>
    </div>
  );
}

function BeachCard({ beach }: { beach: Beach }) {
  const tide = beach.tide_prediction;
  return (
    <Link to={`/beach/${beach.id}`} className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-card">
      {beach.image_url ? (
        <img src={beach.image_url} alt={beach.name} className="h-55 w-full object-cover" />
      ) : (
        <div className="h-55 w-full bg-foam" aria-hidden />
      )}
      <div className="flex flex-col gap-4 p-6">
        <h3 className="text-[22px] font-bold text-ocean">{beach.name}</h3>
        <div className="flex items-center justify-between border-t border-mist pt-4">
          {tide ? (
            <>
              <span className="text-lg font-bold text-ocean">{tide.current_height.toFixed(1)} m</span>
              <span className="rounded-full bg-foam px-2.5 py-1 text-[13px] font-semibold text-ocean">
                {DIRECTION_LABEL[tide.direction]}
              </span>
            </>
          ) : (
            <span className="text-sm">Tide data unavailable</span>
          )}
        </div>
      </div>
    </Link>
  );
}