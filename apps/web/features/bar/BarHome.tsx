"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { HugeiconsIcon } from "@hugeicons/react";
import { BubbleChatIcon, CampfireIcon, Home01Icon, Ticket01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { HomeSections } from "@/features/home/HomeSections";
import { HomeMore } from "@/features/home/HomeMore";
import { TabOpener } from "@/features/home/tabs/HomeTabs";
import { Inbox } from "@/features/inbox/Inbox";
import { useBellCount } from "@/components/TopBar";
import { OnlyBlock } from "./block";
import t from "@/features/home/tabs/tabs.module.css";
import b from "./bar.module.css";

type Slot = "home" | "plans" | "events" | "vibers" | "chats";
type Tab = { id: string; label: string; body: () => ReactNode };

const opener = (id: Parameters<typeof TabOpener>[0]["id"]) => <TabOpener id={id} />;

/** blocks of Your vibe, shown one at a time */
const vibe = (block: string) =>
  function VibeBlock() {
    return (
      <OnlyBlock id={block}>
        <HomeSections only="your-vibe" opener={opener} />
      </OnlyBlock>
    );
  };
const TripBarBlock = vibe("tripbar");
const CrashBlock = vibe("crash");
const WhoBlock = vibe("who");
const TripBlock = vibe("trip");

/** parts of Vibers like you, one at a time (the chapter's clip opens the first) */
const people = (block: string, withOpener = false) =>
  function PeopleBlock() {
    return (
      <OnlyBlock id={block}>
        <HomeMore only="vibers-like-you" opener={withOpener ? opener : () => null} />
      </OnlyBlock>
    );
  };

/**
 * ARPIT's idea (2026-12-21): today's chapters become the bottom bar, and the blocks inside them become
 * the tabs along the top. Five places, Events in the middle as the highlight. A demo only: /home is
 * unchanged.
 */
const SLOTS: { id: Slot; label: string; tabs: Tab[] }[] = [
  {
    id: "home",
    label: "Home",
    tabs: [
      {
        id: "trip",
        label: "Your trip",
        // Your trip line on top, then Plans you could crash, Who's in town and the rest (ARPIT, 2026-12-21)
        body: () => (
          <>
            <TripBarBlock />
            <CrashBlock />
            <WhoBlock />
            <TripBlock />
          </>
        ),
      },
      { id: "today", label: "Today", body: vibe("today") },
      { id: "chat", label: "Group chat", body: vibe("chat") },
      { id: "safe", label: "Stay safe", body: () => <HomeMore only="safe" opener={opener} /> },
    ],
  },
  {
    id: "plans",
    label: "Plans",
    tabs: [
      { id: "quick", label: "Quick plans", body: () => <HomeMore only="plans" opener={opener} /> },
      { id: "week", label: "This week", body: () => <HomeSections only="this-week" opener={opener} /> },
      { id: "day", label: "Day plans", body: () => <HomeSections only="day-plans" opener={opener} /> },
      { id: "explore", label: "Explore", body: () => <HomeMore only="explore" opener={opener} /> },
    ],
  },
  { id: "events", label: "Events", tabs: [{ id: "events", label: "Events", body: () => <HomeMore only="events" opener={opener} /> }] },
  {
    id: "vibers",
    label: "Vibers",
    tabs: [
      { id: "dates", label: "On your dates", body: people("dates", true) },
      { id: "in-plans", label: "In your plans", body: people("in-plans") },
      { id: "like-you", label: "Anywhere", body: people("like-you") },
    ],
  },
  { id: "chats", label: "Chats", tabs: [{ id: "inbox", label: "Chats", body: () => <Inbox /> }] },
];

const ICON = { home: Home01Icon, plans: CampfireIcon, events: Ticket01Icon, vibers: UserGroupIcon, chats: BubbleChatIcon };

export function BarHome() {
  const [slot, setSlot] = useState<Slot>("home");
  const [tab, setTab] = useState<Record<Slot, string>>({ home: "trip", plans: "quick", events: "events", vibers: "dates", chats: "inbox" });
  const count = useBellCount();
  const row = useRef<HTMLDivElement>(null);
  const here = SLOTS.find((s) => s.id === slot)!;
  const open = here.tabs.find((x) => x.id === tab[slot]) ?? here.tabs[0];

  // the docked contents step aside and the top line turns to paper, as on Home's tabs; your initial
  // stays in the top line on phones, since You is no longer in the bar
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.homeTabs = "stuck";
    root.dataset.barDemo = "";
    return () => {
      delete root.dataset.homeTabs;
      delete root.dataset.barDemo;
    };
  }, []);

  // the bar sits on the page itself, above every chapter's own sticky rows
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const host = mounted ? document.body : null;

  const go = (s: Slot) => {
    setSlot(s);
    scrollTo({ top: 0 });
  };
  const pick = (id: string) => {
    setTab((m) => ({ ...m, [slot]: id }));
    scrollTo({ top: 0 });
  };

  // arrow keys move along the top tabs
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = here.tabs.findIndex((x) => x.id === open.id);
    const n = here.tabs.length;
    const to = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : -1;
    if (to < 0) return;
    e.preventDefault();
    pick(here.tabs[to].id);
    row.current?.querySelector<HTMLElement>(`[data-tab="${here.tabs[to].id}"]`)?.focus();
  };

  return (
    <div className={`vc-bleed ${t.area} ${b.area}`}>
      {here.tabs.length > 1 && (
        <div ref={row} className={t.bar} role="tablist" aria-label={here.label} onKeyDown={onKey}>
          {here.tabs.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              data-tab={x.id}
              id={`bar-tab-${x.id}`}
              aria-selected={x.id === open.id}
              aria-controls="bar-panel"
              tabIndex={x.id === open.id ? 0 : -1}
              className={t.tab}
              onClick={() => pick(x.id)}
            >
              {x.label}
            </button>
          ))}
        </div>
      )}

      <div
        key={`${slot}-${open.id}`}
        id="bar-panel"
        role={here.tabs.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={here.tabs.length > 1 ? `bar-tab-${open.id}` : undefined}
        className={`${t.panel} ${b.panel}`}
      >
        {slot === "chats" ? <div className={b.chats}>{open.body()}</div> : open.body()}
      </div>

      {host && createPortal(
      <nav className={b.bar} aria-label="Places in the club">
        {SLOTS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={s.id === "events" ? `${b.item} ${b.main}` : b.item}
            aria-current={s.id === slot ? "page" : undefined}
            aria-label={s.id === "chats" && count > 0 ? `Chats, ${count} new` : undefined}
            onClick={() => go(s.id)}
          >
            <span className={b.icon} aria-hidden="true">
              <HugeiconsIcon icon={ICON[s.id]} size={s.id === "events" ? 28 : 24} strokeWidth={s.id === slot ? 2.2 : 1.7} />
              {s.id === "chats" && count > 0 && <span className={b.badge}>{count > 9 ? "9+" : count}</span>}
            </span>
            <span className={b.label}>{s.label}</span>
          </button>
        ))}
      </nav>,
      host,
      )}
    </div>
  );
}
