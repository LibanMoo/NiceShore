import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useSaveBeach, type BeachInput } from '../api/admin';
import { useBeaches } from '../api/beaches';
import type { Beach } from '../api/types';
import { Breadcrumb } from '../components/Breadcrumb';
import { GlobeIcon, InfoIcon, MapIcon, PinIcon } from '../components/Icons';
import { LocationPicker } from '../components/LocationPicker';
import { TextField } from '../components/TextField';

const DEFAULT_TIMEZONE = 'Africa/Mogadishu';
const FIELD_LABEL = 'text-xs leading-4 font-bold tracking-[0.05em] uppercase';
const FIELD_BOX =
  'w-full rounded-xl border border-outline bg-sand px-4 text-base text-deep placeholder:text-placeholder focus:border-surf focus:shadow-focus focus:outline-none';

/** "10.4396" → 10.4396; null when it isn't a plain number between -max and max. */
function parseDegrees(text: string, max: number): number | null {
  if (!/^-?\d+(\.\d+)?$/.test(text.trim())) return null;
  const value = Number(text);
  return Math.abs(value) <= max ? value : null;
}

/** Same rules as the server, so mistakes get a clear message. */
function validate(input: BeachInput) {
  if (!input.name) return 'Enter the beach’s name.';
  if (parseDegrees(input.latitude, 90) === null) return 'Latitude must be a number from -90 to 90, such as 10.4396.';
  if (parseDegrees(input.longitude, 180) === null) return 'Longitude must be a number from -180 to 180, such as 45.0143.';
  if (input.image_url && !/^https?:\/\/\S+$/i.test(input.image_url)) return 'The photo must be a link that starts with https://.';
  return null;
}

/** /admin/beaches/new and /admin/beaches/:id/edit */
export default function AdminBeachFormPage() {
  const { id } = useParams();
  // The list, not the details page's query: that one fails when a beach has no
  // tide data, and a beach with wrong coordinates is exactly one you need to edit.
  const { data: beaches, isPending, error } = useBeaches();
  const beach = id ? beaches?.find((b) => b.id === id) : undefined;

  return (
    <main className="mx-auto flex max-w-[760px] flex-col gap-8 px-6 pt-6 pb-24">
      <div className="flex flex-col gap-2">
        <Breadcrumb to="/admin/beaches" label="Manage beaches" current={id ? 'Edit beach' : 'Add beach'} />
        <h1 className="m-0 text-[clamp(32px,4vw,48px)] leading-[1.17] font-bold tracking-[-0.02em] text-ocean">
          {id ? (beach?.name ?? 'Edit beach') : 'Add a beach'}
        </h1>
      </div>

      {!id || beach ? (
        <BeachForm key={id ?? 'new'} beach={beach} />
      ) : isPending ? (
        <div aria-busy="true" className="h-96 animate-pulse rounded-3xl bg-sand" />
      ) : (
        <p role="alert" className="m-0 rounded-3xl bg-sand p-8">
          {error ? error.message : 'Beach not found. It may have been deleted.'}
        </p>
      )}
    </main>
  );
}

function BeachForm({ beach }: { beach?: Beach }) {
  const navigate = useNavigate();
  const save = useSaveBeach(beach?.id);
  const [latitude, setLatitude] = useState(beach?.latitude ?? '');
  const [longitude, setLongitude] = useState(beach?.longitude ?? '');
  const [problem, setProblem] = useState<string | null>(null);

  const lat = parseDegrees(latitude, 90);
  const lon = parseDegrees(longitude, 180);
  const message = problem ?? save.error?.message;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name)).trim();
    const input: BeachInput = {
      name: text('name'),
      description: text('description'),
      latitude: latitude.trim(),
      longitude: longitude.trim(),
      status: text('status'),
      image_url: text('image_url'),
      timezone: text('timezone') || DEFAULT_TIMEZONE,
    };

    const found = validate(input);
    setProblem(found);
    if (!found) save.mutate(input, { onSuccess: () => navigate('/admin/beaches') });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <TextField id="beach-name" name="name" label="Name" icon={<InfoIcon />} defaultValue={beach?.name} maxLength={255} required />

      <div className="flex flex-col gap-2">
        <label htmlFor="beach-description" className={FIELD_LABEL}>
          Description
        </label>
        <textarea
          id="beach-description"
          name="description"
          rows={4}
          maxLength={2000}
          defaultValue={beach?.description}
          className={`${FIELD_BOX} py-3`}
        />
      </div>

      <fieldset className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0">
        <legend className="mb-2 p-0 text-[22px] leading-7 font-bold text-ocean">Location</legend>
        <p className="m-0 text-base leading-6">Click the beach on the map, or type its coordinates. The dot must be at the water’s edge.</p>
        <LocationPicker
          point={lat !== null && lon !== null ? { lat, lon } : null}
          onPick={(point) => {
            setLatitude(point.lat.toFixed(6));
            setLongitude(point.lon.toFixed(6));
          }}
        />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4">
          <TextField
            id="beach-latitude"
            label="Latitude (north/south)"
            icon={<PinIcon size={20} />}
            inputMode="decimal"
            placeholder="10.4396"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            required
          />
          <TextField
            id="beach-longitude"
            label="Longitude (east/west)"
            icon={<PinIcon size={20} />}
            inputMode="decimal"
            placeholder="45.0143"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            required
          />
        </div>
      </fieldset>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="beach-status" className={FIELD_LABEL}>
            Status
          </label>
          <select id="beach-status" name="status" defaultValue={beach?.status || 'open'} className={`${FIELD_BOX} h-13`}>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <TextField
          id="beach-timezone"
          name="timezone"
          label="Timezone"
          icon={<GlobeIcon />}
          defaultValue={beach?.timezone || DEFAULT_TIMEZONE}
          autoComplete="off"
        />
      </div>

      <TextField
        id="beach-image"
        name="image_url"
        type="url"
        label="Photo link (optional)"
        icon={<MapIcon />}
        placeholder="https://…"
        defaultValue={beach?.image_url}
        maxLength={255}
      />

      {message && (
        <p role="alert" className="m-0 text-sm leading-5 font-semibold text-danger">
          {message}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={save.isPending}
          className="h-13 rounded-xl bg-ocean px-6 text-base leading-5 font-semibold text-white disabled:opacity-70">
          {save.isPending ? 'Saving…' : beach ? 'Save changes' : 'Add beach'}
        </button>
        <Link
          to="/admin/beaches"
          className="inline-flex h-13 items-center rounded-xl border border-mist bg-white px-6 text-base leading-5 font-semibold text-ocean hover:bg-sand">
          Cancel
        </Link>
      </div>
    </form>
  );
}