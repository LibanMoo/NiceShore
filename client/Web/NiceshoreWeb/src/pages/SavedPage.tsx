import { Link } from 'react-router';
import { useSavedBeaches } from '../api/beaches';
import type { Beach } from '../api/types';
import { BeachImage } from '../components/BeachImage';
import { BookmarkIcon, PlusIcon } from '../components/Icons';
import { SaveOverlayButton } from '../components/SaveButtons';
import { TideChip } from '../components/TideChip';

export default function SavedPage() {
  const { data: beaches, isPending, error, refetch } = useSavedBeaches();
  const count = beaches?.length ?? 0;

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-6 pt-12 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="m-0 text-[clamp(32px,4vw,48px)] leading-[1.17] font-bold tracking-[-0.02em] text-ocean">Saved beaches</h1>
          <p className="m-0 text-lg leading-7">
            {isPending ? 'Loading your beaches…' : `${count} ${count === 1 ? 'beach' : 'beaches'} with live tide status`}
          </p>
        </div>
        <Link
          to="/explore"
          className="inline-flex h-11 items-center gap-2 rounded-xl border-[1.5px] border-surf bg-white px-4 text-base leading-5 font-semibold text-ocean">
          <PlusIcon />
          Find more beaches
        </Link>
      </div>

      {isPending ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-6">
          {[0, 1, 2].map((i) => (
            <div key={i} aria-hidden="true" className="h-[340px] animate-pulse rounded-3xl bg-sand" />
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
        <section className="flex flex-col items-center gap-3 rounded-3xl bg-sand px-8 py-14 text-center">
          <span className="mb-2 flex size-16 items-center justify-center rounded-full bg-foam">
            <BookmarkIcon size={28} />
          </span>
          <h2 className="m-0 text-[22px] leading-7 font-bold text-ocean">No saved beaches yet</h2>
          <p className="m-0 max-w-[420px]">Tap the bookmark on any beach to keep its live tide here.</p>
          <Link
            to="/explore"
            className="mt-3 flex h-13 items-center justify-center rounded-xl bg-ocean px-7 text-base leading-5 font-semibold text-white">
            Explore beaches
          </Link>
        </section>
      ) : (
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-6 p-0">
          {beaches.map((beach) => (
            <SavedCard key={beach.id} beach={beach} />
          ))}
        </ul>
      )}
    </main>
  );
}

function SavedCard({ beach }: { beach: Beach }) {
  const tide = beach.tide_prediction;
  return (
    <li className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-card">
      <div className="relative h-50">
        <BeachImage beach={beach} className="h-50 w-full" decorative />
        <SaveOverlayButton beach={beach} />
      </div>
      <div className="flex flex-col gap-4 p-6">
        <Link to={`/beach/${beach.id}`} className="text-[22px] leading-7 font-bold text-ocean hover:text-sea">
          {beach.name}
        </Link>
        <div className="flex items-center justify-between border-t border-mist pt-4">
          {tide ? (
            <>
              <span className="text-[22px] leading-7 font-bold text-ocean">{tide.current_height.toFixed(1)} m</span>
              <TideChip direction={tide.direction} />
            </>
          ) : (
            <span className="text-sm leading-5">Live tide unavailable</span>
          )}
        </div>
      </div>
    </li>
  );
}