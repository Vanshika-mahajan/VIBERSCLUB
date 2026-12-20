"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useSyncExternalStore } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Notification01Icon } from "@hugeicons/core-free-icons";
import { Avatar } from "@/components/ui";
import { PostButton } from "@/components/PostButton";
import { MusicButton } from "@/components/BackgroundMusic";
import { ThemeButton } from "@/features/palette/PaletteSwitcher";
import { VibeyDenButton } from "@/features/vibey3d/pet/VibeyDen";
import { notesFor, unseen } from "@/lib/demo/notifications";
import { useNearby } from "@/features/trust/useNearby";
import { useDemo, type DemoState } from "@/lib/demo/store";

/**
 * The top line of every app screen: the wordmark at the left (back to the top of Home); at the right
 * + Post and your initial, which opens your profile. On Home, a bell sits beside them with your chats
 * and notifications (matches, requests, events, group chats).
 */
export function TopBar() {
  const pathname = usePathname();
  const me = useDemo((s) => s.me);
  return (
    <>
      {/* Discover draws its own mark and controls in this line */}
      {pathname !== "/discover" && (
        <>
          {/* a band of paper behind the top line, shown when the page under it is paper */}
          <div className="vc-band" aria-hidden="true" />
          <Link href={pathname.startsWith("/preview/phone") ? "/preview/phone/app" : "/home"} className="vc-word" aria-label="Vibers Club">
            {/* the logo: VIBERS CLUB in a solid block (Espresso on paper, Ivory over dark pictures) */}
            <span className="vc-logo" aria-hidden="true">
              <b>VIBERS</b>
              <span>CLUB</span>
            </span>
          </Link>
        </>
      )}
      <div className="vc-top">
        <PostButton />
        <MusicButton />
        {/* themes, /preview only like the palette itself (2026-12-20) */}
        {!pathname?.startsWith("/preview/profile-v2") && !pathname?.startsWith("/home-classic") && <ThemeButton />}
        {/* Vibey's den, his door: /preview only until ARPIT approves (2026-12-16) */}
        {!pathname?.startsWith("/home-classic") && <VibeyDenButton />}
        {(pathname === "/home" || pathname === "/preview") && <Bell />}
        <Link
          href="/profile"
          className="vc-profile__button"
          aria-label="Your profile"
          aria-current={pathname === "/profile" ? "page" : undefined}
        >
          <Avatar name={me.name} size={40} />
        </Link>
      </div>
    </>
  );
}

const noop = () => () => {};

/**
 * How many things wait for you: matches, requests, events you joined, their chats and plans near you.
 * "New for your vibe" suggestions stay in the inbox but no longer count (2026-12-19), so a first visit
 * does not open on "9+".
 */
export function useBellCount() {
  // each slice as it is; the count is worked out below
  const liked = useDemo((s) => s.liked);
  const connections = useDemo((s) => s.connections);
  const rsvps = useDemo((s) => s.rsvps);
  const joinedAt = useDemo((s) => s.joinedAt);
  const hosted = useDemo((s) => s.hosted);
  const blocked = useDemo((s) => s.blocked);
  const me = useDemo((s) => s.me);
  const seen = useDemo((s) => s.seenNotes);
  const nearbyNotes = useNearby().notes;
  // the count depends on today's date, so it is worked out in the browser only
  const inBrowser = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const count = useMemo(
    () =>
      inBrowser
        ? unseen(
            notesFor({
              liked,
              connections,
              rsvps,
              joinedAt,
              hosted,
              blocked,
              me,
            } as DemoState).concat(nearbyNotes),
            seen,
          ).filter((n) => n.kind !== "suggest").length
        : 0,
    [inBrowser, liked, connections, rsvps, joinedAt, hosted, blocked, me, seen, nearbyNotes],
  );
  return count;
}

function Bell() {
  const count = useBellCount();
  return (
    <Link
      href="/inbox"
      className="vc-bell"
      aria-label={`Chats and notifications${count ? `, ${count} new` : ""}`}
    >
      <HugeiconsIcon icon={Notification01Icon} size={20} strokeWidth={1.8} />
      {count > 0 && (
        <span className="vc-profile__badge" aria-hidden="true">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
