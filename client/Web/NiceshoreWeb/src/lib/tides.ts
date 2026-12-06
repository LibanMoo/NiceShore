import type { TideDirection, TideTable } from "../api/types";

export const DIRECTION_LABEL: Record<TideDirection, string> = {
  rising: "Rising",
  falling: "Falling",
  slack: "Steady", // the design calls slack water "Steady"
};

/** "12:50" in the beach's own timezone, whatever the viewer's clock is. */
export function formatTime(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(iso));
}

export function nextExtremes(t: TideTable, now = Date.now()) {
  const upcoming = t.extremes.filter((e) => Date.parse(e.date) > now);
  return {
    high: upcoming.find((e) => e.type === "High"),
    low: upcoming.find((e) => e.type === "Low"),
  };
}

/** Straight-line distance, for "1.2 km away" once you have the browser's location. */
export function distanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
) {
  const R = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * R) / 2) ** 2 +
    Math.cos(lat1 * R) *
      Math.cos(lat2 * R) *
      Math.sin(((lon2 - lon1) * R) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}
