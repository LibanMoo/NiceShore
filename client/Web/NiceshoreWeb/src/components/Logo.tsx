type LogoMarkProps = { size?: number; inverted?: boolean };

/** The wave mark. `inverted` = white tile for dark backgrounds (login panel). */
export function LogoMark({ size = 36, inverted = false }: LogoMarkProps) {
  const tile = inverted ? '#FFFFFF' : '#003366';
  const wave = inverted ? '#003366' : '#FFFFFF';
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="14" fill={tile} />
      <path d="M14.5 24a9.5 9.5 0 0 1 19 0z" fill="#00BFFF" />
      <path d="M9 24c2.5-2.4 5-2.4 7.5 0s5 2.4 7.5 0 5-2.4 7.5 0 5 2.4 7.5 0" fill="none" stroke={wave} strokeWidth="3" strokeLinecap="round" />
      <path d="M15 31c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0" fill="none" stroke={wave} strokeOpacity={inverted ? 0.45 : 0.55} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}