import type { SVGProps } from 'react';
import type { TideDirection } from '../api/types';

type IconProps = { size?: number; className?: string };

const base: SVGProps<SVGSVGElement> = {
  viewBox: '0 0 24 24',
  fill: 'none',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export function SearchIcon({ size = 22, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <circle cx="11" cy="11" r="7" stroke="#003366" />
      <path d="m20 20-3.6-3.6" stroke="#00BFFF" />
    </svg>
  );
}

export function PinIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" stroke="#003366" />
      <circle cx="12" cy="9.5" r="2.5" stroke="#00BFFF" />
    </svg>
  );
}

export function LocateIcon({ size = 22, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className} stroke="#003366">
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.5" fill="#00BFFF" stroke="#00BFFF" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className} stroke="currentColor">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function MailIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className} stroke="#4A5568">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </svg>
  );
}

export function LockIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className} stroke="#4A5568">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function EyeIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" stroke="#003366" />
      <circle cx="12" cy="12" r="3" stroke="#00BFFF" />
    </svg>
  );
}

export function EyeOffIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.9 0 3.5-.6 4.9-1.4" stroke="#003366" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" stroke="#00BFFF" />
      <path d="m3 3 18 18" stroke="#003366" />
    </svg>
  );
}

const TIDE_PATH: Record<TideDirection, string> = {
  rising: 'M12 19V5M6 11l6-6 6 6',
  falling: 'M12 5v14M6 13l6 6 6-6',
  slack: 'M5 12h14',
};

/** Up / down / flat arrow. Pass `label` when the arrow is the only thing saying the direction. */
export function TideArrowIcon({ direction, size = 14, label }: { direction: TideDirection; size?: number; label?: string }) {
  return (
    <svg
      {...base}
      width={size}
      height={size}
      stroke="#00668A"
      strokeWidth={2.5}
      {...(label ? { role: 'img', 'aria-label': label, 'aria-hidden': undefined } : {})}>
      <path d={TIDE_PATH[direction]} />
    </svg>
  );
}

export function BookmarkIcon({ size = 20, filled = false, className }: IconProps & { filled?: boolean }) {
  return (
    <svg {...base} width={size} height={size} className={className} fill={filled ? '#003366' : 'none'} stroke="#003366">
      <path d="M7 3.5h10a1 1 0 0 1 1 1V21l-6-4-6 4V4.5a1 1 0 0 1 1-1z" />
    </svg>
  );
}

export function ArrowLeftIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className} stroke="currentColor">
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className} stroke="#4A5568">
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function PlusIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className} stroke="#003366">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function MapIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z" stroke="#003366" />
      <path d="M9 4v14M15 6v14" stroke="#00BFFF" />
    </svg>
  );
}

export function RefreshIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <path d="M20 12a8 8 0 1 1-2.3-5.6" stroke="#003366" />
      <path d="M20 4v4h-4" stroke="#00BFFF" />
    </svg>
  );
}

export function PinOffIcon({ size = 44, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className} strokeWidth={1.75}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" stroke="#4A5568" />
      <path d="M4 4l16 16" stroke="#BA1A1A" />
    </svg>
  );
}

export function InfoIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <circle cx="12" cy="12" r="9" stroke="#003366" />
      <path d="M12 11v5" stroke="#003366" />
      <path d="M12 8h.01" stroke="#00BFFF" strokeWidth={2.5} />
    </svg>
  );
}

/** `duotone`: blue shoulders (settings list); plain grey for form fields. */
export function PersonIcon({ size = 20, className, duotone = false }: IconProps & { duotone?: boolean }) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <circle cx="12" cy="8" r="4" stroke={duotone ? '#003366' : '#4A5568'} />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" stroke={duotone ? '#00BFFF' : '#4A5568'} />
    </svg>
  );
}

export function CalendarIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className} stroke="#4A5568">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}

export function TuneIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" stroke="#003366" />
      <circle cx="15" cy="7" r="2" stroke="#00BFFF" />
      <circle cx="9" cy="17" r="2" stroke="#00BFFF" />
    </svg>
  );
}

export function BellIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z" stroke="#003366" />
      <path d="M10 20.5a2 2 0 0 0 4 0" stroke="#00BFFF" />
    </svg>
  );
}

export function GlobeIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <circle cx="12" cy="12" r="9" stroke="#003366" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" stroke="#00BFFF" />
    </svg>
  );
}

export function SunIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <circle cx="12" cy="12" r="4" stroke="#003366" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" stroke="#00BFFF" />
    </svg>
  );
}

export function ShieldIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className}>
      <path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z" stroke="#003366" />
      <path d="m9 12 2 2 4-4" stroke="#00BFFF" />
    </svg>
  );
}

export function TrashIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className} stroke="#BA1A1A">
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
    </svg>
  );
}

export function LogoutIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...base} width={size} height={size} className={className} stroke="#BA1A1A">
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" />
    </svg>
  );
}