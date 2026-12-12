import type { Beach } from '../api/types';

/** The beach photo, or a pale blue block when the beach has no image_url. */
export function BeachImage({ beach, className, decorative = false }: { beach: Beach; className: string; decorative?: boolean }) {
  return beach.image_url ? (
    <img
      src={beach.image_url}
      alt={decorative ? '' : `Photo of ${beach.name}`}
      className={`block object-cover ${className}`}
    />
  ) : (
    <div aria-hidden="true" className={`bg-foam ${className}`} />
  );
}