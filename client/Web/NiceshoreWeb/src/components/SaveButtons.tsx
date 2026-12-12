import { useSavedBeaches, useToggleSaved } from '../api/beaches';
import type { Beach } from '../api/types';
import { BookmarkIcon } from './Icons';

function useSaveState(beach: Beach) {
  const { data: saved } = useSavedBeaches();
  const toggle = useToggleSaved();
  const isSaved = saved?.some((b) => b.id === beach.id) ?? false;
  return {
    isSaved,
    ready: saved !== undefined,
    onToggle: () => toggle.mutate({ beach, saved: isSaved }),
  };
}

/** Round bookmark button that sits on the top-right corner of a beach photo. */
export function SaveOverlayButton({ beach }: { beach: Beach }) {
  const { isSaved, ready, onToggle } = useSaveState(beach);
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={!ready}
      aria-pressed={isSaved}
      aria-label={isSaved ? `Remove ${beach.name} from saved` : `Save ${beach.name}`}
      className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full bg-white/85 backdrop-blur-md disabled:opacity-60">
      <BookmarkIcon filled={isSaved} />
    </button>
  );
}

/** "Save" / "Saved" button next to the title on the details page. */
export function SaveToggleButton({ beach }: { beach: Beach }) {
  const { isSaved, ready, onToggle } = useSaveState(beach);
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={!ready}
      aria-pressed={isSaved}
      className={`inline-flex h-11 items-center gap-2 rounded-xl border-[1.5px] border-surf px-4 text-base leading-5 font-semibold text-ocean disabled:opacity-60 ${
        isSaved ? 'bg-foam' : 'bg-white'
      }`}>
      <BookmarkIcon size={18} filled={isSaved} />
      {isSaved ? 'Saved' : 'Save'}
    </button>
  );
}