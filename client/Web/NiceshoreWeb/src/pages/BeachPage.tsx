import { Link, useParams } from 'react-router';
import { useBeach } from '../api/beaches';
import { ApiError } from '../api/client';
import type { Beach, TideTable } from '../api/types';
import { BeachImage } from '../components/BeachImage';
import { Breadcrumb } from '../components/Breadcrumb';
import { InfoIcon, PinIcon, TideArrowIcon } from '../components/Icons';
import { SaveToggleButton } from '../components/SaveButtons';
import { TideChart, TideExtremesList } from '../components/TideChart';
import { TideChip } from '../components/TideChip';
import { formatCoords } from '../lib/location';
import { formatTime, tideProgress } from '../lib/tides';
import { useNow } from '../lib/useNow';

export default function BeachPage() {
  const { id } = useParams();
  const { data, isPending, error, refetch } = useBeach(id);

  if (isPending) {
    return (
      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-6 pt-6 pb-24" aria-busy="true">
        <Breadcrumb to="/explore" label="Explore" current="Loading…" />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(480px,100%),1fr))] gap-8">
          <div className="h-[360px] animate-pulse rounded-3xl bg-sand" />
          <div className="h-[360px] animate-pulse rounded-3xl bg-sand" />
        </div>
      </main>
    );
  }

  if (error) {
    const notFound = error instanceof ApiError && (error.status === 404 || error.status === 400);
    return (
      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-6 pt-6 pb-24">
        <Breadcrumb to="/explore" label="Explore" current={notFound ? 'Not found' : 'Unavailable'} />
        <section role="alert" className="flex flex-col items-start gap-4 rounded-3xl bg-sand p-10">
          <h1 className="m-0 text-[30px] leading-[38px] font-bold text-ocean">{notFound ? 'Beach not found' : 'Couldn’t load this beach'}</h1>
          <p className="m-0">{notFound ? 'This beach may have been removed.' : error.message}</p>
          {notFound ? (
            <Link to="/explore" className="font-semibold text-sea hover:text-ocean">
              Browse beaches
            </Link>
          ) : (
            <button type="button" onClick={() => refetch()} className="font-semibold text-sea hover:text-ocean">
              Try again
            </button>
          )}
        </section>
      </main>
    );
  }

  const { beach, tides } = data;

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-6 pt-6 pb-24">
      <Breadcrumb to="/explore" label="Explore" current={beach.name} />

      <section className="grid grid-cols-[repeat(auto-fit,minmax(min(480px,100%),1fr))] items-stretch gap-8">
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h1 className="m-0 text-[clamp(32px,4vw,48px)] leading-[1.17] font-bold tracking-[-0.02em] text-ocean">{beach.name}</h1>
            <SaveToggleButton beach={beach} />
          </div>
          <CurrentTideCard beach={beach} tides={tides} />
        </div>
        <BeachImage beach={beach} className="h-full min-h-[360px] w-full rounded-3xl" />
      </section>

      <div className="flex flex-wrap items-start gap-8">
        <section aria-labelledby="beach-chart" className="flex min-w-0 flex-[2_1_560px] flex-col gap-6 rounded-3xl bg-white p-8 shadow-card">
          <h2 id="beach-chart" className="m-0 text-[30px] leading-[38px] font-semibold text-ocean">
            Tides, next 24 hours
          </h2>
          <TideChart tides={tides} timeZone={beach.timezone} placeName={beach.name} />
          <TideExtremesList tides={tides} timeZone={beach.timezone} />
        </section>

        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-6">
          <section aria-labelledby="beach-about" className="flex flex-col gap-4 rounded-3xl bg-white p-8 shadow-card">
            <h2 id="beach-about" className="m-0 text-[22px] leading-7 font-bold text-ocean">
              About {beach.name}
            </h2>
            {beach.description && <p className="m-0 text-base leading-6">{beach.description}</p>}
            <div className="flex items-center gap-2 rounded-xl bg-sand px-4 py-3 text-sm leading-5 font-semibold text-ocean">
              <PinIcon />
              <span>{formatCoords(Number(beach.latitude), Number(beach.longitude))}</span>
            </div>
          </section>

          <TideStatesExplainer />
        </div>
      </div>
    </main>
  );
}

function CurrentTideCard({ beach, tides }: { beach: Beach; tides: TideTable }) {
  const tide = beach.tide_prediction;
  const now = useNow();
  const progress = tideProgress(tides, now);

  return (
    <section aria-labelledby="beach-now" className="flex flex-auto flex-col justify-center gap-5 rounded-3xl bg-white p-8 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="beach-now" className="m-0 text-xs leading-4 font-bold tracking-[0.05em] uppercase">
            Current tide
          </h2>
          <p className="m-0 text-6xl leading-[72px] font-bold tracking-[-0.02em] text-ocean">
            {tide ? `${tide.current_height.toFixed(1)} m` : '—'}
          </p>
        </div>
        {tide && <TideChip direction={tide.direction} variant="large" />}
      </div>

      {progress && (
        <div className="flex flex-col gap-2">
          <div
            role="progressbar"
            aria-label={`Progress from ${progress.prev.type.toLowerCase()} tide to ${progress.next.type.toLowerCase()} tide`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.percent}
            className="h-2 overflow-hidden rounded-full bg-mist">
            <div className="h-2 rounded-full bg-surf" style={{ width: `${progress.percent}%` }} />
          </div>
          <div className="flex justify-between text-sm leading-5">
            <span>
              {progress.prev.type} · {formatTime(progress.prev.date, beach.timezone)}
            </span>
            <span>
              {progress.next.type} · {formatTime(progress.next.date, beach.timezone)}
            </span>
          </div>
        </div>
      )}

      <p className="m-0 text-sm leading-5">
        {beach.current_tide
          ? `Reading for ${formatTime(beach.current_tide.date, beach.timezone)}, beach time`
          : 'Live tide data is unavailable right now.'}
      </p>
    </section>
  );
}

function TideStatesExplainer() {
  return (
    <section aria-labelledby="beach-learn" className="flex flex-col gap-5 rounded-3xl bg-sand p-8">
      <h2 id="beach-learn" className="m-0 flex items-center gap-2 text-lg leading-7 font-bold text-ocean">
        <InfoIcon size={22} />
        What do tide states mean?
      </h2>
      <div className="flex items-start gap-3">
        <span className="flex size-8 flex-none items-center justify-center rounded-full bg-foam">
          <TideArrowIcon direction="rising" size={16} />
        </span>
        <p className="m-0 text-base leading-6">
          <strong className="text-ocean">Rising</strong> — water is coming in toward high tide.
        </p>
      </div>
      <div className="flex items-start gap-3">
        <span className="flex size-8 flex-none items-center justify-center rounded-full bg-mist">
          <TideArrowIcon direction="falling" size={16} />
        </span>
        <p className="m-0 text-base leading-6">
          <strong className="text-ocean">Falling</strong> — water is going out toward low tide.
        </p>
      </div>
      <div className="flex items-start gap-3">
        <span className="flex size-8 flex-none items-center justify-center rounded-full border border-outline bg-white">
          <TideArrowIcon direction="slack" size={16} />
        </span>
        <p className="m-0 text-base leading-6">
          <strong className="text-ocean">Steady</strong> — the short pause at high or low tide, also called slack water.
        </p>
      </div>
    </section>
  );
}