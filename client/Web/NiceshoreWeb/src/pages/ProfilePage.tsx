import { useState } from "react";
import { Link } from "react-router";
import { useSavedBeaches } from "../api/beaches";
import { useAuth } from "../auth/useAuth";
import {
  BookmarkIcon,
  InfoIcon,
  LogoutIcon,
  PinIcon,
  TuneIcon,
} from "../components/Icons";
import { MenuCard, MenuRow } from "../components/Menu";
import { useIsAdmin } from "../api/admin";

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const { data: saved } = useSavedBeaches();
  const { data: isAdmin } = useIsAdmin();
  const [showAbout, setShowAbout] = useState(false);

  const name = user?.full_name.trim() ?? "";
  const count = saved?.length;

  return (
    <main className="mx-auto flex max-w-[1040px] flex-col gap-8 px-6 pt-12 pb-24">
      <h1 className="m-0 text-[clamp(32px,4vw,48px)] leading-[1.17] font-bold tracking-[-0.02em] text-ocean">
        Your profile
      </h1>

      <div className="flex flex-wrap items-start gap-6">
        <section
          aria-label="Account summary"
          className="flex flex-[1_1_280px] flex-col items-center gap-4 rounded-3xl bg-sand p-8 text-center"
        >
          <div
            aria-hidden="true"
            className="flex size-28 items-center justify-center rounded-full bg-foam text-[44px] leading-[52px] font-bold text-ocean shadow-[0_10px_25px_-5px_rgba(0,51,102,0.08)]"
          >
            {name.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col gap-0.5">
            <h2 className="m-0 text-[22px] leading-7 font-bold text-ocean">
              {name}
            </h2>
            <p className="m-0 text-base leading-6 break-all">{user?.email}</p>
          </div>
          <Link
            to="/saved"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-mist bg-white px-3.5 text-sm leading-5 font-semibold text-ocean"
          >
            <BookmarkIcon size={16} filled />
            {count === undefined
              ? "Saved beaches"
              : `${count} saved ${count === 1 ? "beach" : "beaches"}`}
          </Link>
        </section>

        <div className="flex flex-[2_1_420px] flex-col gap-6">
          <MenuCard as="nav" label="Account">
            {isAdmin && (
              <MenuRow
                icon={<PinIcon size={20} />}
                title="Manage beaches"
                subtitle="Add, edit and delete beaches"
                to="/admin/beaches"
              />
            )}
            <MenuRow
              icon={<BookmarkIcon />}
              title="Saved beaches"
              subtitle="See tides for the places you follow"
              to="/saved"
            />
            <MenuRow
              icon={<TuneIcon />}
              title="Settings"
              subtitle="Tide alerts, language, privacy and account"
              to="/settings"
            />
            <MenuRow
              icon={<InfoIcon />}
              title="About NiceShore"
              onClick={() => setShowAbout((v) => !v)}
            />
          </MenuCard>

          {showAbout && (
            <p className="m-0 rounded-3xl bg-sand p-6 text-base leading-6">
              NiceShore shows live tide heights, high and low times, and your
              saved beaches — on your phone or on the web. Tide predictions come
              from WorldTides.
            </p>
          )}

          <button
            type="button"
            onClick={signOut}
            className="inline-flex h-13 items-center justify-center gap-2 self-start rounded-xl border border-mist bg-white px-6 text-base leading-5 font-semibold text-danger hover:bg-[#ffdad6]"
          >
            <LogoutIcon />
            Log out
          </button>
        </div>
      </div>
    </main>
  );
}
