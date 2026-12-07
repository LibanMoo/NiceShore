import 'leaflet/dist/leaflet.css';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { CircleMarker, MapContainer, TileLayer, Tooltip } from 'react-leaflet';
import { useBeach, useBeaches } from '../api/beaches';
import type { Beach } from '../api/types';
import { Breadcrumb } from '../components/Breadcrumb';
import { ChevronRightIcon, PinIcon, PinOffIcon, RefreshIcon } from '../components/Icons';
import { TideChart, TideExtremesList } from '../components/TideChart';
import { TideChip } from '../components/TideChip';
import { formatCoords, formatKm, useCoords, type Coords } from '../lib/location';
import { DIRECTION_LABEL, distanceKm } from '../lib/tides';

/** Tides are only shown for a beach this close to the user. */
const TIDE_RANGE_KM = 150;

type Ranked = { beach: Beach; km: number };

export default function MapPage() {
  const { coords, status, locate } = useCoords();

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-6 pt-6 pb-24">
      <div className="flex flex-col gap-2">
        <Breadcrumb to="/explore" label="Explore" current="Your area" />
        <h1 className="m-0 text-[clamp(32px,4vw,48px)] leading-[1.17] font-bold tracking-[-0.02em] text-ocean">Your area</h1>
      </div>

      {coords ? (
        <AreaView coords={coords} updating={status === 'locating'} updateFailed={status === 'denied'} onUpdate={locate} />
      ) : status === 'denied' ? (
        <section className="flex w-full max-w-[560px] flex-col items-center gap-6 self-center rounded-3xl bg-sand p-[clamp(32px,5vw,56px)] text-center">
          <span className="flex size-24 items-center justify-center rounded-full bg-white">
            <PinOffIcon />
          </span>
          <div className="flex flex-col gap-2">
            <h2 className="m-0 text-[30px] leading-[38px] font-bold text-ocean">Location access is off</h2>
            <p className="m-0 text-lg leading-7">
              Click the location icon in your browser’s address bar, allow location for NiceShore, then try again.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={locate} className="h-13 rounded-xl bg-ocean px-6 text-base leading-5 font-semibold text-white">
              Try again
            </button>
            <Link
              to="/explore"
              className="flex h-13 items-center justify-center rounded-xl border-[1.5px] border-surf px-5 text-base leading-5 font-semibold text-ocean">
              Browse beaches instead
            </Link>
          </div>
        </section>
      ) : (
        <section className="flex w-full max-w-[560px] flex-col items-center gap-6 self-center rounded-3xl bg-sand p-[clamp(32px,5vw,56px)] text-center">
          <span className="flex size-24 items-center justify-center rounded-full bg-foam">
            <PinIcon size={44} />
          </span>
          <div className="flex flex-col gap-2">
            <h2 className="m-0 text-[30px] leading-[38px] font-bold text-ocean">See tides where you are</h2>
            <p className="m-0 text-lg leading-7">
              NiceShore uses your location to show your area on the map and the nearest beach with tide data. It’s saved in this
              browser, so you only need to do this once.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={locate}
              disabled={status === 'locating'}
              aria-busy={status === 'locating'}
              className="flex h-13 items-center justify-center gap-2 rounded-xl bg-ocean px-6 text-base leading-5 font-semibold text-white shadow-[0_10px_25px_-5px_rgba(0,51,102,0.08)] disabled:opacity-70">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="7" />
                <circle cx="12" cy="12" r="2.5" fill="#00BFFF" stroke="#00BFFF" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              </svg>
              {status === 'locating' ? 'Finding your location…' : 'Allow location access'}
            </button>
            <Link to="/explore" className="flex h-13 items-center justify-center px-5 text-base leading-5 font-semibold text-sea">
              Not now
            </Link>
          </div>
          <p className="m-0 text-sm leading-5">Your browser will ask for permission. You can change it at any time in Settings.</p>
        </section>
      )}
    </main>
  );
}

type AreaViewProps = { coords: Coords; updating: boolean; updateFailed: boolean; onUpdate: () => void };

function AreaView({ coords, updating, updateFailed, onUpdate }: AreaViewProps) {
  const { data: beaches, isPending, error } = useBeaches();

  const ranked = useMemo<Ranked[]>(
    () =>
      (beaches ?? [])
        .map((beach) => ({
          beach,
          km: distanceKm(coords.lat, coords.lon, Number(beach.latitude), Number(beach.longitude)),
        }))
        .sort((a, b) => a.km - b.km),
    [beaches, coords],
  );
  const nearest = ranked[0];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-6">
          <section aria-labelledby="map-place" className="flex flex-col gap-4 rounded-3xl bg-sand p-8">
            <p className="m-0 text-xs leading-4 font-bold tracking-[0.05em] uppercase">Your saved location</p>
            <div className="flex flex-col gap-1">
              <h2 id="map-place" className="m-0 text-[30px] leading-[38px] font-bold text-ocean">
                {nearest ? `${formatKm(nearest.km)} from ${nearest.beach.name}` : 'Your location'}
              </h2>
              <p className="m-0 text-base leading-6">{formatCoords(coords.lat, coords.lon)}</p>
            </div>
            <button
              type="button"
              onClick={onUpdate}
              disabled={updating}
              className="inline-flex h-11 items-center gap-2 self-start rounded-xl border-[1.5px] border-surf bg-white px-4 text-base leading-5 font-semibold text-ocean disabled:opacity-70">
              <RefreshIcon />
              Update my location
            </button>
            <p aria-live="polite" className="m-0 text-sm leading-5">
              {updating
                ? 'Updating your location…'
                : updateFailed
                  ? 'Couldn’t update your location. Showing your saved location.'
                  : 'Saved in this browser when you shared your location.'}
            </p>
          </section>

          <section aria-labelledby="map-near" className="flex flex-col gap-3">
            <h2 id="map-near" className="m-0 text-[22px] leading-7 font-bold text-ocean">
              Beaches near you
            </h2>
            {isPending ? (
              <div className="h-36 animate-pulse rounded-3xl bg-sand" />
            ) : error ? (
              <p className="m-0 rounded-3xl bg-sand p-6">{error.message}</p>
            ) : ranked.length === 0 ? (
              <p className="m-0 rounded-3xl bg-sand p-6">No beaches have been added yet.</p>
            ) : (
              <ul className="m-0 flex list-none flex-col divide-y divide-mist overflow-hidden rounded-3xl bg-white p-0 shadow-card">
                {ranked.slice(0, 3).map(({ beach, km }) => {
                  const tide = beach.tide_prediction;
                  return (
                    <li key={beach.id}>
                      <Link to={`/beach/${beach.id}`} className="flex min-h-18 items-center gap-4 px-6 hover:bg-sand/60">
                        <span className="flex flex-auto flex-col">
                          <span className="text-base leading-6 font-bold text-ocean">{beach.name}</span>
                          <span className="text-sm leading-5 text-ink">
                            {formatKm(km)} away
                            {tide && ` · ${tide.current_height.toFixed(1)} m ${DIRECTION_LABEL[tide.direction].toLowerCase()}`}
                          </span>
                        </span>
                        <ChevronRightIcon />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <section
          aria-labelledby="map-area"
          className="flex min-w-0 flex-[2_1_560px] flex-col overflow-hidden rounded-3xl bg-white shadow-card">
          <h2 id="map-area" className="m-0 px-6 py-4 text-xs leading-4 font-bold tracking-[0.05em] uppercase">
            Map of your area
          </h2>
          <AreaMap coords={coords} beaches={ranked.slice(0, 10)} />
          <div className="flex flex-wrap gap-5 px-6 py-3 text-[13px] leading-4 font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded-full border-2 border-white bg-ocean shadow-[0_0_0_1px_#003366]" />
              You
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full border border-ocean bg-surf" />
              Beach
            </span>
          </div>
        </section>
      </div>

      {nearest &&
        (nearest.km <= TIDE_RANGE_KM ? (
          <NearestTide nearest={nearest} />
        ) : (
          <section className="flex flex-col items-center gap-3 rounded-3xl bg-sand px-8 py-12 text-center">
            <h2 className="m-0 text-[22px] leading-7 font-bold text-ocean">No beach with tides near you yet</h2>
            <p className="m-0 max-w-[520px] text-base leading-6">
              Tides are shown within {TIDE_RANGE_KM} km of a NiceShore beach. The closest is {nearest.beach.name}, {formatKm(nearest.km)} away.
            </p>
          </section>
        ))}
    </div>
  );
}

function AreaMap({ coords, beaches }: { coords: Coords; beaches: Ranked[] }) {
  const closest = beaches[0];
  // Fit the user and the closest beach; zoom in on the user alone when there's no beach.
  const bounds: [number, number][] | undefined = closest
    ? [
        [coords.lat, coords.lon],
        [Number(closest.beach.latitude), Number(closest.beach.longitude)],
      ]
    : undefined;

  return (
    <div aria-label={`Map of the area around your location, ${formatCoords(coords.lat, coords.lon)}`} role="region">
      <MapContainer
        // Remount when the location changes so the view re-centres.
        key={`${coords.lat},${coords.lon},${closest?.beach.id ?? ''}`}
        center={[coords.lat, coords.lon]}
        zoom={11}
        bounds={bounds}
        boundsOptions={{ padding: [48, 48], maxZoom: 13 }}
        scrollWheelZoom={false}
        className="h-[480px] w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {beaches.map(({ beach, km }) => (
          <CircleMarker
            key={beach.id}
            center={[Number(beach.latitude), Number(beach.longitude)]}
            radius={7}
            pathOptions={{ color: '#003366', weight: 1.5, fillColor: '#00BFFF', fillOpacity: 1 }}>
            <Tooltip>
              {beach.name} · {formatKm(km)}
            </Tooltip>
          </CircleMarker>
        ))}
        <CircleMarker
          center={[coords.lat, coords.lon]}
          radius={8}
          pathOptions={{ color: '#FFFFFF', weight: 3, fillColor: '#003366', fillOpacity: 1 }}>
          <Tooltip>You</Tooltip>
        </CircleMarker>
      </MapContainer>
    </div>
  );
}

function NearestTide({ nearest }: { nearest: Ranked }) {
  const { beach, km } = nearest;
  const { data, isPending, error } = useBeach(beach.id);
  const tide = beach.tide_prediction;

  return (
    <section aria-labelledby="map-tide" className="flex flex-wrap gap-8 rounded-3xl bg-white p-8 shadow-card">
      <div className="flex flex-[1_1_260px] flex-col gap-4">
        <h2 id="map-tide" className="m-0 text-xs leading-4 font-bold tracking-[0.05em] uppercase">
          Tide now · {beach.name}
        </h2>
        <div className="flex flex-wrap items-center gap-4">
          <p className="m-0 text-6xl leading-[72px] font-bold tracking-[-0.02em] text-ocean">
            {tide ? `${tide.current_height.toFixed(1)} m` : '—'}
          </p>
          {tide && <TideChip direction={tide.direction} variant="large" />}
        </div>
        <p className="m-0 text-sm leading-5">{formatKm(km)} from you</p>
        <Link to={`/beach/${beach.id}`} className="self-start text-base leading-5 font-semibold text-sea hover:text-ocean">
          View beach details
        </Link>
      </div>

      <div className="flex min-w-0 flex-[2_1_480px] flex-col gap-3">
        <h3 className="m-0 text-[22px] leading-7 font-bold text-ocean">Tides, next 24 hours</h3>
        {isPending ? (
          <div className="h-[220px] animate-pulse rounded-2xl bg-sand" />
        ) : error ? (
          <p className="m-0">{error.message}</p>
        ) : (
          <>
            <TideChart tides={data.tides} timeZone={beach.timezone} placeName={beach.name} />
            <TideExtremesList tides={data.tides} timeZone={beach.timezone} />
          </>
        )}
      </div>
    </section>
  );
}