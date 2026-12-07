import type { TideTable } from '../api/types';
import { formatTime, heightAt } from '../lib/tides';
import { useNow } from '../lib/useNow';

const W = 720; // drawing width
const TOP = 36; // highest point of the curve
const BOTTOM = 186; // lowest point of the curve
const BASE = 190; // baseline under the filled area

type ChartProps = { tides: TideTable; timeZone: string; placeName: string };

/** Tide curve with a NOW marker and the highs/lows, drawn from the WorldTides height table. */
export function TideChart({ tides, timeZone, placeName }: ChartProps) {
  const now = useNow();
  const { heights } = tides;
  if (heights.length < 2) {
    return <p className="m-0">Not enough tide data to draw a chart.</p>;
  }

  const times = heights.map((h) => Date.parse(h.date));
  const start = times[0];
  const end = times[times.length - 1];
  const values = heights.map((h) => h.height);
  const pad = (Math.max(...values) - Math.min(...values)) * 0.1 || 0.5;
  const low = Math.min(...values) - pad;
  const high = Math.max(...values) + pad;

  const x = (t: number) => ((t - start) / (end - start)) * W;
  const y = (v: number) => BOTTOM - ((v - low) / (high - low)) * (BOTTOM - TOP);

  const line = 'M' + heights.map((h, i) => `${x(times[i]).toFixed(1)},${y(h.height).toFixed(1)}`).join(' L');
  const area = `${line} L${W},${BASE} L0,${BASE} Z`;

  const nowHeight = heightAt(tides, now);
  const nowX = x(now);
  const marks = tides.extremes.filter((e) => {
    const t = Date.parse(e.date);
    return t >= start && t <= end;
  });
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => start + f * (end - start));

  const label =
    `Tide height at ${placeName}: ` +
    marks.map((m) => `${m.type.toLowerCase()} ${m.height.toFixed(1)} m at ${formatTime(m.date, timeZone)}`).join(', ') +
    (nowHeight !== null ? `. Now ${nowHeight.toFixed(1)} m.` : '.');

  return (
    <svg viewBox="0 0 720 220" width="100%" role="img" aria-label={label} className="block h-auto">
      <path d={area} fill="#D9F5FF" />
      <path d={line} fill="none" stroke="#003366" strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="0" y1={BASE} x2={W} y2={BASE} stroke="#E2E8F0" strokeWidth="1" />

      {nowHeight !== null && (
        <>
          <line x1={nowX} y1="18" x2={nowX} y2={BASE} stroke="#00668A" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x={Math.min(Math.max(nowX, 48), W - 48)} y="12" textAnchor="middle" fontSize="12" fontWeight="700" fill="#00668A">
            NOW · {formatTime(now, timeZone)}
          </text>
          <circle cx={nowX} cy={y(nowHeight)} r="7" fill="#00BFFF" stroke="#FFFFFF" strokeWidth="3" />
        </>
      )}

      {marks.map((m) => {
        const mx = x(Date.parse(m.date));
        const my = y(m.height);
        return (
          <g key={m.date}>
            <circle cx={mx} cy={my} r="5" fill="#003366" />
            <text
              x={Math.min(Math.max(mx, 24), W - 24)}
              y={m.type === 'High' ? my - 14 : my + 20}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#003366">
              {m.height.toFixed(1)} m
            </text>
          </g>
        );
      })}

      {ticks.map((t, i) => (
        <text
          key={t}
          x={i === 0 ? 2 : i === ticks.length - 1 ? W - 2 : x(t)}
          y="212"
          fontSize="12"
          fill="#4A5568"
          textAnchor={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'}>
          {formatTime(t, timeZone)}
        </text>
      ))}
    </svg>
  );
}

/** The High / Low tiles under the chart. The next one is highlighted. */
export function TideExtremesList({ tides, timeZone }: { tides: TideTable; timeZone: string }) {
  const now = useNow();
  const upcoming = tides.extremes.filter((e) => Date.parse(e.date) > now);
  const nextHigh = upcoming.find((e) => e.type === 'High');
  const nextLow = upcoming.find((e) => e.type === 'Low');
  const first = upcoming[0];

  if (tides.extremes.length === 0) return null;

  return (
    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(160px,100%),1fr))] gap-3 p-0">
      {tides.extremes.map((e) => {
        const highlighted = e === first;
        const isNext = e === nextHigh || e === nextLow;
        return (
          <li key={e.date} className={`flex flex-col gap-0.5 rounded-2xl p-4 ${highlighted ? 'bg-foam text-ocean' : 'bg-sand'}`}>
            <span className="text-xs leading-4 font-bold tracking-[0.05em] uppercase">
              {e.type}
              {isNext && ' · next'}
            </span>
            <span className="text-[22px] leading-7 font-bold text-ocean">{e.height.toFixed(1)} m</span>
            <span className="text-sm leading-5">{formatTime(e.date, timeZone)}</span>
          </li>
        );
      })}
    </ul>
  );
}