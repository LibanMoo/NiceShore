import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';

type Point = { lat: number; lon: number };

/** Shown when there is no point yet: the whole Somali coast. */
const START = { center: [6, 47] as [number, number], zoom: 5 };

/** A map where clicking sets the beach's position. */
export function LocationPicker({ point, onPick }: { point: Point | null; onPick: (point: Point) => void }) {
  return (
    <MapContainer
      center={point ? [point.lat, point.lon] : START.center}
      zoom={point ? 11 : START.zoom}
      className="isolate h-[360px] w-full rounded-xl border border-outline">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onPick={onPick} />
      {point && (
        <>
          <CircleMarker
            center={[point.lat, point.lon]}
            radius={10}
            pathOptions={{ color: '#003366', weight: 3, fillColor: '#00BFFF', fillOpacity: 1 }}
          />
          <Follow lat={point.lat} lon={point.lon} />
        </>
      )}
    </MapContainer>
  );
}

function ClickHandler({ onPick }: { onPick: (point: Point) => void }) {
  useMapEvents({
    click(e) {
      // wrap(): after scrolling around the world, longitudes can be above 180.
      const { lat, lng } = e.latlng.wrap();
      onPick({ lat, lon: lng });
    },
  });
  return null;
}

/** Keeps the point in view when the coordinates are typed instead of clicked. */
function Follow({ lat, lon }: { lat: number; lon: number }) {
  const map = useMap();
  useEffect(() => {
    map.panTo([lat, lon]);
  }, [map, lat, lon]);
  return null;
}