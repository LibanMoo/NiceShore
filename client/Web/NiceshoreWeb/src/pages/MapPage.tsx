import 'leaflet/dist/leaflet.css';
import { useState } from 'react';
import { Link } from 'react-router';
import { Circle, CircleMarker, MapContainer, TileLayer, Tooltip } from 'react-leaflet';
import { useBeach, useNearbyBeaches } from '../api/beaches';
import type { NearbyBeach } from '../api/types';
import { Breadcrumb } from '../components/Breadcrumb';
import { ChevronRightIcon, PinIcon, PinOffIcon, RefreshIcon } from '../components/Icons';
import { TideChart, TideExtremesList } from '../components/TideChart';
import { TideChip } from '../components/TideChip';
import { formatCoords, formatKm, useCoords, type Coords } from '../lib/location';
import { DIRECTION_LABEL } from '../lib/tides';

/** Search radius choices. The server allows up to 200 km. */
const RADII_KM = [10, 30, 100] as const;
type RadiusKm = (typeof RADII_KM)[number];
const DEFAULT_RADIUS_KM: RadiusKm = 30;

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
  const [radiusKm, setRadiusKm] = useState<RadiusKm>(DEFAULT_RADIUS_KM);
  // The server returns only the beaches inside the radius, closest first.
  const { data, isPending, isFetching, error, refetch } = useNearbyBeaches(coords, radiusKm);
  const beaches = data?.beaches ?? [];
  const nearest = beaches[0];
  const wider = RADII_KM.find((r) => r > radiusKm);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-6">
          <section aria-labelledby="map-place" className="flex flex-col gap-4 rounded-3xl bg-sand p-8">
            <p className="m-0 text-xs leading-4 font-bold tracking-[0.05em] uppercase">Your saved location</p>
            <div className="flex flex-col gap-1">
              <h2 id="map-place" className="m-0 text-[30px] leading-[38px] font-bold text-ocean">
                {nearest ? `${formatKm(nearest.distance_km)} from ${nearest.name}` : 'Your location'}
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="map-near" className="m-0 text-[22px] leading-7 font-bold text-ocean">
                Beaches near you
              </h2>
              <div role="group" aria-label="Search radius" className="flex gap-1.5">
                {RADII_KM.map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={r === radiusKm}
                    onClick={() => setRadiusKm(r)}
                    className={`h-9 rounded-full border px-3 text-sm leading-5 whitespace-nowrap ${
                      r === radiusKm ? 'border-surf bg-foam font-bold text-ocean' : 'border-mist bg-white font-semibold text-ink'
                    }`}>
                    {r} km
                  </button>
                ))}
              </div>
            </div>

            {isPending ? (
              <div className="h-36 animate-pulse rounded-3xl bg-sand" />
            ) : error ? (
              <div role="alert" className="flex flex-wrap items-center gap-4 rounded-3xl bg-sand p-6">
                <p className="m-0">{error.message}</p>
                <button type="button" onClick={() => refetch()} className="font-semibold text-sea hover:text-ocean">
                  Try again
                </button>
              </div>
            ) : beaches.length === 0 ? (
              <p className="m-0 rounded-3xl bg-sand p-6">No NiceShore beaches within {radiusKm} km of you.</p>
            ) : (
              <ul
                aria-busy={isFetching}
                className={`m-0 flex list-none flex-col divide-y divide-mist overflow-hidden rounded-3xl bg-white p-0 shadow-card ${
                  isFetching ? 'opacity-60' : ''
                }`}>
                {beaches.map((beach) => {
                  const tide = beach.tide_prediction;
                  return (
                    <li key={beach.id}>
                      <Link to={`/beach/${beach.id}`} className="flex min-h-18 items-center gap-4 px-6 hover:bg-sand/60">
                        <span className="flex flex-auto flex-col">
                          <span className="text-base leading-6 font-bold text-ocean">{beach.name}</span>
                          <span className="text-sm leading-5 text-ink">
                            {formatKm(beach.distance_km)} away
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
            Map of your area · {radiusKm} km
          </h2>
          <AreaMap coords={coords} radiusKm={radiusKm} beaches={beaches} />
          <div className="flex flex-wrap gap-5 px-6 py-3 text-[13px] leading-4 font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded-full border-2 border-white bg-ocean shadow-[0_0_0_1px_#003366]" />
              You
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full border border-ocean bg-surf" />
              Beach
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded-full border-[1.5px] border-dashed border-sea" />
              Search area
            </span>
          </div>
        </section>
      </div>

      {nearest ? (
        <NearestTide beach={nearest} />
      ) : (
        !isPending &&
        !error && (
          <section className="flex flex-col items-center gap-3 rounded-3xl bg-sand px-8 py-12 text-center">
            <h2 className="m-0 text-[22px] leading-7 font-bold text-ocean">No beaches within {radiusKm} km</h2>
            <p className="m-0 max-w-[520px] text-base leading-6">
              NiceShore doesn’t have a beach close to you yet. Search a wider area or browse every beach.
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              {wider && (
                <button
                  type="button"
                  onClick={() => setRadiusKm(wider)}
                  className="h-13 rounded-xl bg-ocean px-6 text-base leading-5 font-semibold text-white">
                  Search within {wider} km
                </button>
              )}
              <Link
                to="/explore"
                className="flex h-13 items-center justify-center rounded-xl border-[1.5px] border-surf bg-white px-5 text-base leading-5 font-semibold text-ocean">
                Browse all beaches
              </Link>
            </div>
          </section>
        )
      )}
    </div>
  );
}

/** South-west and north-east corners of a box around the search circle, so the map shows the whole radius. */
function radiusBounds({ lat, lon }: Coords, radiusKm: number): [[number, number], [number, number]] {
  const dLat = radiusKm / 111.32;
  const dLon = radiusKm / (111.32 * Math.max(Math.cos((lat * Math.PI) / 180), 0.01));
  return [
    [lat - dLat, lon - dLon],
    [lat + dLat, lon + dLon],
  ];
}

function AreaMap({ coords, radiusKm, beaches }: { coords: Coords; radiusKm: number; beaches: NearbyBeach[] }) {
  return (
    <div aria-label={`Map of beaches within ${radiusKm} km of your location, ${formatCoords(coords.lat, coords.lon)}`} role="region">
      <MapContainer
        // Remount when the location or radius changes so the view re-fits the search circle.
        key={`${coords.lat},${coords.lon},${radiusKm}`}
        bounds={radiusBounds(coords, radiusKm)}
        boundsOptions={{ padding: [24, 24] }}
        scrollWheelZoom={false}
        className="h-[480px] w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Circle
          center={[coords.lat, coords.lon]}
          radius={radiusKm * 1000}
          pathOptions={{ color: '#00668A', weight: 1.5, dashArray: '6 6', fillColor: '#00BFFF', fillOpacity: 0.06 }}
        />
        {beaches.map((beach) => (
          <CircleMarker
            key={beach.id}
            center={[Number(beach.latitude), Number(beach.longitude)]}
            radius={7}
            pathOptions={{ color: '#003366', weight: 1.5, fillColor: '#00BFFF', fillOpacity: 1 }}>
            <Tooltip>
              {beach.name} · {formatKm(beach.distance_km)}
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

function NearestTide({ beach }: { beach: NearbyBeach }) {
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
        <p className="m-0 text-sm leading-5">{formatKm(beach.distance_km)} from you</p>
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