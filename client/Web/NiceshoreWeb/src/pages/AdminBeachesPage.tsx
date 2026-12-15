import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { useDeleteBeach } from '../api/admin';
import { useBeaches } from '../api/beaches';
import type { Beach } from '../api/types';
import { BeachImage } from '../components/BeachImage';
import { Breadcrumb } from '../components/Breadcrumb';
import { PlusIcon, TrashIcon } from '../components/Icons';
import { formatCoords } from '../lib/location';

export default function AdminBeachesPage() {
  const { data, isPending, isFetching, error, refetch } = useBeaches();
  const [deleting, setDeleting] = useState<Beach | null>(null);

  const beaches = [...(data ?? [])].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main className="mx-auto flex max-w-[1040px] flex-col gap-8 px-6 pt-6 pb-24">
      <div className="flex flex-col gap-2">
        <Breadcrumb to="/profile" label="Profile" current="Manage beaches" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="m-0 text-[clamp(32px,4vw,48px)] leading-[1.17] font-bold tracking-[-0.02em] text-ocean">Manage beaches</h1>
            <p aria-live="polite" className="m-0 text-lg leading-7">
              {isPending
                ? 'Loading beaches…'
                : `${beaches.length} ${beaches.length === 1 ? 'beach' : 'beaches'}${isFetching ? ' · updating…' : ''}`}
            </p>
          </div>
          <Link
            to="/admin/beaches/new"
            className="inline-flex h-11 items-center gap-2 rounded-xl border-[1.5px] border-surf bg-white px-4 text-base leading-5 font-semibold text-ocean">
            <PlusIcon />
            Add beach
          </Link>
        </div>
      </div>

      {isPending ? (
        <div aria-hidden="true" className="h-60 animate-pulse rounded-3xl bg-sand" />
      ) : error ? (
        <div role="alert" className="flex flex-wrap items-center gap-4 rounded-3xl bg-sand p-8">
          <p className="m-0">{error.message}</p>
          <button type="button" onClick={() => refetch()} className="font-semibold text-sea hover:text-ocean">
            Try again
          </button>
        </div>
      ) : beaches.length === 0 ? (
        <p className="m-0 rounded-3xl bg-sand p-8">There are no beaches yet. Add the first one.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-mist overflow-hidden rounded-3xl bg-white p-0 shadow-card">
          {beaches.map((beach) => (
            <li key={beach.id} className="flex flex-wrap items-center gap-4 px-6 py-4">
              <BeachImage beach={beach} decorative className="size-16 flex-none rounded-xl" />
              <div className="flex min-w-0 flex-[1_1_240px] flex-col">
                <Link to={`/beach/${beach.id}`} className="text-base leading-6 font-bold text-ocean hover:underline">
                  {beach.name}
                </Link>
                <span className="text-sm leading-5">
                  {formatCoords(Number(beach.latitude), Number(beach.longitude))} · <span className="capitalize">{beach.status}</span>
                </span>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/admin/beaches/${beach.id}/edit`}
                  aria-label={`Edit ${beach.name}`}
                  className="inline-flex h-11 items-center rounded-xl border border-mist bg-white px-4 text-base leading-5 font-semibold text-ocean hover:bg-sand">
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleting(beach)}
                  aria-label={`Delete ${beach.name}`}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-mist bg-white px-4 text-base leading-5 font-semibold text-danger hover:bg-[#ffdad6]">
                  <TrashIcon />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {deleting && <DeleteDialog key={deleting.id} beach={deleting} onClose={() => setDeleting(null)} />}
    </main>
  );
}

function DeleteDialog({ beach, onClose }: { beach: Beach; onClose: () => void }) {
  const remove = useDeleteBeach();
  const opened = useRef(false);

  return (
    <dialog
      ref={(el) => {
        // showModal (not the "open" attribute) traps focus and makes Esc close it.
        if (el && !opened.current) {
          opened.current = true;
          el.showModal();
        }
      }}
      onClose={onClose}
      aria-labelledby="delete-title"
      className="m-auto w-[min(480px,calc(100%-48px))] rounded-3xl bg-white p-8 text-ink backdrop:bg-ocean/50">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 id="delete-title" className="m-0 text-[22px] leading-7 font-bold text-ocean">
            Delete {beach.name}?
          </h2>
          <p className="m-0 text-base leading-6">
            It also disappears from the saved list of everyone who saved it. This can’t be undone.
          </p>
        </div>

        {remove.error && (
          <p role="alert" className="m-0 text-sm leading-5 font-semibold text-danger">
            {remove.error.message}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="h-11 rounded-xl border border-mist bg-white px-5 text-base leading-5 font-semibold text-ocean hover:bg-sand">
            Cancel
          </button>
          <button
            type="button"
            disabled={remove.isPending}
            onClick={() => remove.mutate(beach.id, { onSuccess: onClose })}
            className="h-11 rounded-xl bg-danger px-5 text-base leading-5 font-semibold text-white disabled:opacity-70">
            {remove.isPending ? 'Deleting…' : 'Delete beach'}
          </button>
        </div>
      </div>
    </dialog>
  );
}