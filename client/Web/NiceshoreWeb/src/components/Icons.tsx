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