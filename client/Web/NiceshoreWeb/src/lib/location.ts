import { useCallback, useState } from "react";

export type Coords = { lat: number; lon: number };

// Same key the Home page uses, so a location shared on one page is used on every page.
const LOCATION_KEY = "niceshore.location";

export function readCoords(): Coords | null {
  try {
    return JSON.parse(localStorage.getItem(LOCATION_KEY) ?? "null");
  } catch {
    return null;
  }
}

/** Ask the browser for the user's position and remember it. Rejects if refused or unavailable. */
export function requestCoords(): Promise<Coords> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("This browser can’t share its location."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
        };
        localStorage.setItem(LOCATION_KEY, JSON.stringify(coords));
        resolve(coords);
      },
      (err) => reject(err),
      { timeout: 10_000 },
    );
  });
}

export type LocationStatus = "idle" | "locating" | "denied";

/** The saved location plus a function that asks for a fresh one. */
export function useCoords() {
  const [coords, setCoords] = useState<Coords | null>(readCoords);
  const [status, setStatus] = useState<LocationStatus>("idle");

  const locate = useCallback(async () => {
    setStatus("locating");
    try {
      setCoords(await requestCoords());
      setStatus("idle");
      return true;
    } catch {
      setStatus("denied");
      return false;
    }
  }, []);

  return { coords, status, locate };
}

/** "1.2 km", "15 km", "1,240 km" */
export function formatKm(km: number) {
  return km < 10
    ? `${km.toFixed(1)} km`
    : `${Math.round(km).toLocaleString("en-US")} km`;
}

/** "2.0392° N, 45.3400° E" */
export function formatCoords(lat: number, lon: number) {
  return `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? "E" : "W"}`;
}
