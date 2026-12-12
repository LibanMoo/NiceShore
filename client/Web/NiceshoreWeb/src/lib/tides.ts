import type { TideDirection, TideTable } from "../api/types";

export const DIRECTION_LABEL: Record<TideDirection, string> = {
  rising: "Rising",
  falling: "Falling",
  slack: "Steady", // the design calls slack water "Steady"
};

/** "12:50" in the beach's own timezone, whatever the viewer's clock is. */
export function formatTime(iso: string | number, timeZone: string) {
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

/** Tide height at a moment, read off the WorldTides height table (straight line between readings). */
export function heightAt(t: TideTable, at = Date.now()): number | null {
  const h = t.heights;
  for (let i = 0; i < h.length - 1; i++) {
    const a = Date.parse(h[i].date);
    const b = Date.parse(h[i + 1].date);
    if (at >= a && at <= b) {
      return (
        h[i].height + ((at - a) / (b - a)) * (h[i + 1].height - h[i].height)
      );
    }
  }
  return null;
}

/**
 * How far the water has moved from the last high/low toward the next one.
 * null when the table doesn't contain an extreme on both sides of `at`.
 */
export function tideProgress(t: TideTable, at = Date.now()) {
  const extremes = t.extremes.map((e) => ({ ...e, time: Date.parse(e.date) }));
  const prev = [...extremes].reverse().find((e) => e.time <= at);
  const next = extremes.find((e) => e.time > at);
  const now = heightAt(t, at);
  if (!prev || !next || now === null || next.height === prev.height)
    return null;
  const fraction = (now - prev.height) / (next.height - prev.height);
  return {
    prev,
    next,
    percent: Math.round(Math.min(1, Math.max(0, fraction)) * 100),
  };
}
