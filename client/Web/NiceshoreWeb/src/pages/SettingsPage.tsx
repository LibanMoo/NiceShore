import { useEffect, useState, type ReactNode } from 'react';
import { useAuth } from '../auth/useAuth';
import { Breadcrumb } from '../components/Breadcrumb';
import { BellIcon, GlobeIcon, PersonIcon, PinIcon, ShieldIcon, SunIcon, TrashIcon } from '../components/Icons';
import { MenuCard, MenuRow } from '../components/Menu';
import { Toggle } from '../components/Toggle';
import { requestCoords } from '../lib/location';

const APP_VERSION = '1.0.0';
const ALERTS_KEY = 'niceshore.tide_alerts';

type Permission = 'granted' | 'denied' | 'prompt' | 'unknown';

const PERMISSION_TEXT: Record<Permission, string> = {
  granted: 'Allowed',
  denied: 'Blocked — allow it from the icon in your browser’s address bar',
  prompt: 'Not allowed yet',
  unknown: 'Your browser decides when to ask',
};

/** Live browser permission for location (changes if the user flips it in the address bar). */
function useLocationPermission() {
  const [permission, setPermission] = useState<Permission>('unknown');

  useEffect(() => {
    let status: PermissionStatus | undefined;
    const update = () => status && setPermission(status.state);
    navigator.permissions
      ?.query({ name: 'geolocation' })
      .then((s) => {
        status = s;
        update();
        s.addEventListener('change', update);
      })
      .catch(() => setPermission('unknown'));
    return () => status?.removeEventListener('change', update);
  }, []);

  return permission;
}

function SettingsSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="m-0 px-1 text-xs leading-4 font-bold tracking-[0.05em] uppercase">
        {title}
      </h2>
      <MenuCard>{children}</MenuCard>
    </section>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();
  const permission = useLocationPermission();
  const [alerts, setAlerts] = useState(() => localStorage.getItem(ALERTS_KEY) !== 'off');
  const [showAccount, setShowAccount] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  function changeAlerts(on: boolean) {
    // TODO: send this to the server once it has a notification-settings endpoint.
    setAlerts(on);
    localStorage.setItem(ALERTS_KEY, on ? 'on' : 'off');
  }

  function askForLocation() {
    if (permission === 'denied') {
      setNotice('Location is blocked for this site. Click the icon in your browser’s address bar, allow location, then reload the page.');
      return;
    }
    requestCoords()
      .then(() => setNotice('Location allowed. Distances and the map now use your position.'))
      .catch(() => setNotice('Location wasn’t allowed.'));
  }

  return (
    <main className="mx-auto flex max-w-[808px] flex-col gap-8 px-6 pt-6 pb-24">
      <div className="flex flex-col gap-2">
        <Breadcrumb to="/profile" label="Profile" current="Settings" />
        <h1 className="m-0 text-[clamp(32px,4vw,48px)] leading-[1.17] font-bold tracking-[-0.02em] text-ocean">Settings</h1>
      </div>

      {notice && (
        <p role="status" className="m-0 rounded-xl bg-foam px-4 py-3 text-sm leading-5 text-ocean">
          {notice}
        </p>
      )}

      <SettingsSection id="settings-preferences" title="Preferences">
        <MenuRow
          tall
          icon={<BellIcon />}
          title="Tide alerts"
          titleId="settings-alerts"
          subtitle="Notifications for your saved beaches"
          trailing={<Toggle checked={alerts} onChange={changeAlerts} labelledBy="settings-alerts" />}
        />
        <MenuRow tall icon={<GlobeIcon />} title="Language" subtitle="English (US)" trailing={<ComingSoon />} />
        <MenuRow tall icon={<SunIcon />} title="Appearance" subtitle="Light" trailing={<ComingSoon />} />
      </SettingsSection>

      <SettingsSection id="settings-privacy" title="Privacy & security">
        <MenuRow icon={<PinIcon size={20} />} title="Location access" subtitle={PERMISSION_TEXT[permission]} onClick={askForLocation} />
        <MenuRow icon={<ShieldIcon />} title="Privacy policy" trailing={<ComingSoon />} />
      </SettingsSection>

      <SettingsSection id="settings-account" title="Account">
        <MenuRow icon={<PersonIcon duotone />} title="Account information" onClick={() => setShowAccount((v) => !v)} />
        {showAccount && (
          <dl className="m-0 flex flex-col gap-3 bg-sand px-6 py-5">
            <div className="flex flex-wrap justify-between gap-2">
              <dt>Full name</dt>
              <dd className="m-0 font-semibold text-ocean">{user?.full_name}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt>Email</dt>
              <dd className="m-0 font-semibold break-all text-ocean">{user?.email}</dd>
            </div>
          </dl>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div className="flex flex-col">
            <span className="text-base leading-6 font-semibold text-danger">Delete account</span>
            <span className="text-sm leading-5">Permanently removes your account and saved beaches.</span>
          </div>
          <button
            type="button"
            // TODO: call the server's delete-account endpoint once it exists, then sign out.
            onClick={() => setNotice('Deleting an account isn’t available yet. Contact support to remove your account.')}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-mist bg-white px-4 text-base leading-5 font-semibold text-danger hover:bg-[#ffdad6]">
            <TrashIcon />
            Delete
          </button>
        </div>
      </SettingsSection>

      <p className="m-0 text-center text-xs leading-4">NiceShore web v{APP_VERSION}</p>
    </main>
  );
}

function ComingSoon() {
  return <span className="flex-none rounded-full bg-sand px-2.5 py-1 text-xs leading-4 font-semibold">Coming soon</span>;
}