"use client";

import { useTripFacts } from "@/features/placefirst/facts";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { HugeiconsIcon } from "@hugeicons/react";
import { BubbleChatIcon, CampfireIcon, Home01Icon, Ticket01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { HomeSections } from "@/features/home/HomeSections";
import { HomeMore } from "@/features/home/HomeMore";
import { TabOpener } from "@/features/home/tabs/HomeTabs";
import { Notes } from "@/features/inbox/Inbox";
import { ChatsScreen } from "@/features/chats/ChatsScreen";
import { PlanGroupRows } from "@/features/plans/PlanGroupRows";
import { ChatDoor } from "@/features/phone/chatDoor";
import { TripGroupRow } from "@/features/phone/PhoneClub";
import { EventsPage } from "@/features/club/EventsPage";
import { PartsWay, usePartsWay, WayParts } from "@/features/blocks/ways";
import { useBellCount } from "@/components/TopBar";
import { trip } from "@/features/phone/trip";
import { OnlyBlock } from "./block";
import t from "@/features/home/tabs/tabs.module.css";
import b from "./bar.module.css";

type Slot = "home" | "plans" | "events" | "vibers" | "chats";
/** `looking`: what the tab is for someone with no place picked (place-first demo, ARPIT, 2026-12-22) */
type Tab = {
  id: string;
  label: string;
  body: () => ReactNode;
  looking?: { label: string; body?: () => ReactNode };
  /** the label when there's a place but no dates */
  undated?: string;
};

const opener = (id: Parameters<typeof TabOpener>[0]["id"]) => <TabOpener id={id} />;

/** blocks of Your vibe, shown one at a time */
const vibe = (block: string | string[]) =>
  function VibeBlock() {
    return (
      <OnlyBlock id={block}>
        <HomeSections only="your-vibe" opener={opener} />
      </OnlyBlock>
    );
  };
/**
 * Chapters with many blocks show them as a second row of tabs, one block at a time (ARPIT picked way A,
 * 2026-12-22: "just split only those chapters who has many blocks"). `top` stays above the row.
 */
/** `looking` renames a block for "Just looking around" in the place-first demo (ARPIT, 2026-12-22) */
type Sub = {
  id: string;
  title: string;
  line: string;
  blocks: string[];
  looking?: [string, string];
  /** a place but no dates: no line may say "your dates" (ARPIT, 2026-12-22) */
  undated?: (where: string) => [string, string];
};
const split = (label: string, live: Sub[], top: string[] = [], demo?: Sub[]) =>
  function SplitChapter() {
    // the newer layout when there is one (Your trip: ARPIT, 2026-12-24, "just combine them directly to phone")
    const subs = demo ?? live;
    const way = usePartsWay() ?? "row";
    const facts = useTripFacts();
    const looking = facts.looking;
    const node = (ids: string[]) => (
      <OnlyBlock id={ids}>
        <HomeSections only="your-vibe" opener={opener} />
      </OnlyBlock>
    );
    if (way === "jump") return node([...top, ...subs.flatMap((s) => s.blocks)]);
    return (
      <>
        {top.length > 0 && node(top)}
        <WayParts way={way} label={label} parts={subs.map((s) => {
            const [title, line] = (looking && s.looking) || (!facts.hasDates && s.undated?.(facts.where)) || [s.title, s.line];
            return { id: s.id, title, line, node: node(s.blocks) };
          })} />
      </>
    );
  };
const TripSplit = split(
  "Parts of Your trip",
  [
    { id: "crash", title: "Plans you could crash", line: "Open plans on your dates.", blocks: ["crash"], looking: ["Plans around the club", "Open plans, every place."], undated: (w) => ["Plans you could crash", `Open plans in ${w}.`] },
    { id: "who", title: "Who's in town", line: "Vibers here when you are.", blocks: ["who"], looking: ["Where the club is", "This week, by place."], undated: (w) => [`Who's into ${w}`, "Add dates to see who overlaps."] },
    { id: "trip", title: "Your trip", line: "Your pass, your vibe, your people.", blocks: ["trip"] },
  ],
  ["tripbar"],
  // ARPIT (2026-12-24, "combine plans you could crash and whos in town", then "just combine them directly to
  // phone"): one part, plans then people, live on phones. The two separate parts above are kept, unused.
  [
    { id: "crash", title: "What's on, who's in", line: "Open plans, and who's in town.", blocks: ["crash", "who", "crash-more"], looking: ["Plans around the club", "Open plans, every place."], undated: (w) => ["What's on, who's in", `Open plans in ${w}, and who's into it.`] },
    { id: "trip", title: "Your trip", line: "Your pass, your vibe, your people.", blocks: ["trip"] },
  ],
);
const TodaySplit = split("Parts of Today", [
  { id: "fresh", title: "Fresh today", line: "Up next, today's stranger, this or that.", blocks: ["today", "t-fresh"] },
  { id: "live", title: "Happening now", line: "Plans starting as you read this.", blocks: ["today", "t-live"] },
  // Your crew sits under Play (ARPIT, 2026-12-24, "combine your crew with play under play tab")
  { id: "play", title: "Play", line: "Swipe plans, the club map, your crew.", blocks: ["today", "t-play", "t-crew"] },
  { id: "memories", title: "Memories", line: "The polaroid wall.", blocks: ["today", "t-memories"] },
]);

/**
 * Discover (ARPIT, 2026-12-22, "first have the opportunity to discover what's up for them"): with no
 * place picked, Your trip becomes the whole club. Existing blocks only, in a looker's order.
 */
function DiscoverSplit() {
  const way = usePartsWay() ?? "row";
  const home = (ids: string[]) => (
    <OnlyBlock id={ids}>
      <HomeSections only="your-vibe" opener={opener} />
    </OnlyBlock>
  );
  const parts = [
    { id: "now", title: "Happening now", line: "Plans starting as you read this.", node: home(["today", "t-live"]) },
    { id: "crash", title: "Plans around the club", line: "Open plans, every place.", node: home(["crash"]) },
    { id: "where", title: "Where the club is", line: "This week, by place.", node: home(["who"]) },
    {
      id: "like",
      title: "Vibers like you",
      line: "Matched on your vibe, from anywhere.",
      node: (
        <OnlyBlock id="like-you">
          <HomeMore only="vibers-like-you" opener={() => null} />
        </OnlyBlock>
      ),
    },
    { id: "trip", title: "Your trip", line: "Your vibe, your people.", node: home(["trip"]) },
  ];
  if (way === "jump") return <>{home(["tripbar"])}{parts.map((p) => <div key={p.id}>{p.node}</div>)}</>;
  return (
    <>
      {home(["tripbar"])}
      <WayParts way={way} label="Parts of Discover" parts={parts} />
    </>
  );
}

/** parts of Vibers like you, one at a time (the chapter's clip opens the first) */
const people = (block: string, withOpener = false) =>
  function PeopleBlock() {
    return (
      <OnlyBlock id={block}>
        <HomeMore only="vibers-like-you" opener={withOpener ? opener : () => null} />
      </OnlyBlock>
    );
  };

/** On your dates, for someone with no place: who's popular anywhere, and one tap to see who overlaps */
const likeYou = people("like-you");
function PopularNow() {
  const Like = likeYou;
  return (
    <>
      <div className={b.nudge}>
        <p>
          <b>No place, no dates, no problem.</b> These Vibers share your vibe. Pick a place to see who&apos;s there
          when you are.
        </p>
        <button type="button" className="btn" onClick={() => trip.change()}>
          Pick a place
        </button>
      </div>
      <Like />
    </>
  );
}

/**
 * Chats, for someone with no place picked: nothing to read yet, so the inbox's sample chats wait
 * (ARPIT, 2026-12-22) and two doors lead to where chats start. They come back once a place is picked.
 */
function QuietInbox() {
  const go = (to: string) => dispatchEvent(new CustomEvent("vc:open-tab", { detail: to }));
  return (
    <div className={b.nudge}>
      <p>
        <b>Quiet in here. For now.</b> Chats start when you say hi to a Viber or join a plan. Both take one tap.
      </p>
      <div className={b.nudgeRow}>
        <button type="button" className="btn" onClick={() => go("vibers-like-you")}>
          Find your people
        </button>
        <button type="button" className="btn-ghost" onClick={() => go("plans")}>
          Find a plan
        </button>
      </div>
    </div>
  );
}

/**
 * ARPIT's idea (2026-12-21): today's chapters become the bottom bar, and the blocks inside them become
 * the tabs along the top. Five places, Events in the middle as the highlight. Since 2026-12-21 this is
 * /home on a phone (HomeByWidth).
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
        body: TripSplit,
        looking: { label: "Discover", body: DiscoverSplit },
      },
      { id: "today", label: "Today", body: TodaySplit },
      // a door to the chat, which opens in Chats (ARPIT, 2026-12-24: "chats should be the tab")
      { id: "chat", label: "Group chat", body: ChatOnHome },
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
  {
    id: "events",
    label: "Events",
    tabs: [
      {
        id: "events",
        label: "Events",
        // the chapter's clip first (ARPIT wanted it kept), then the same page as See all events
        body: () => (
          <>
            {opener("events")}
            <EventsPage asSection />
          </>
        ),
      },
    ],
  },
  {
    id: "vibers",
    label: "Vibers",
    tabs: [
      { id: "dates", label: "On your dates", body: people("dates", true), looking: { label: "Popular now", body: PopularNow }, undated: "Here this week" },
      { id: "in-plans", label: "In your plans", body: people("in-plans") },
      { id: "like-you", label: "Anywhere", body: people("like-you") },
    ],
  },
  {
    id: "chats",
    label: "Chats",
    tabs: [
      // chats open right here; the trip's group chat leads the list (ARPIT, 2026-12-24)
      { id: "inbox", label: "Chats", body: ChatsTab, looking: { label: "Chats", body: QuietOrChat } },
      // the trip group chat lives here (ARPIT, 2026-12-22); Home's tab opens it
      { id: "group", label: "Group chat", body: vibe("chat") },
      // what used to open first under Chats, now a tab of its own (nothing removed)
      { id: "notes", label: "Notifications", body: NotesTab },
    ],
  },
];

const ChatVibe = vibe("chat");
function ChatOnHome() {
  return (
    <ChatDoor.Provider value>
      <ChatVibe />
    </ChatDoor.Provider>
  );
}
function ChatsTab() {
  return (
    <ChatsScreen
      embedded
      inHome
      pinned={
        <>
          <TripGroupRow />
          <PlanGroupRows />
        </>
      }
    />
  );
}
/** someone just looking still gets the chat they asked for (a "Message" tap elsewhere) */
function QuietOrChat() {
  const [asked] = useState(() => typeof window !== "undefined" && !!sessionStorage.getItem("vc:open-chat"));
  return asked ? <ChatsTab /> : <QuietInbox />;
}
function NotesTab() {
  return (
    <div className="vc-inbox max-w-2xl">
      <Notes />
    </div>
  );
}

const ICON = { home: Home01Icon, plans: CampfireIcon, events: Ticket01Icon, vibers: UserGroupIcon, chats: BubbleChatIcon };

/** old links into Home's chapters (/home#events and the rest) open the right place and tab */
const HASH: Record<string, [Slot, string]> = {
  "your-vibe": ["home", "trip"],
  safe: ["home", "safe"],
  plans: ["plans", "quick"],
  "this-week": ["plans", "week"],
  "day-plans": ["plans", "day"],
  explore: ["plans", "explore"],
  events: ["events", "events"],
  "vibers-like-you": ["vibers", "dates"],
  chats: ["chats", "inbox"],
  "group-chat": ["chats", "group"],
};
const START: Record<Slot, string> = { home: "trip", plans: "quick", events: "events", vibers: "dates", chats: "inbox" };
const fromHash = (): [Slot, string] | null =>
  typeof location === "undefined" ? null : (HASH[location.hash.slice(1)] ?? null);

export function BarHome() {
  const [slot, setSlot] = useState<Slot>(() => fromHash()?.[0] ?? "home");
  const [tab, setTab] = useState<Record<Slot, string>>(() => {
    const h = fromHash();
    return h ? { ...START, [h[0]]: h[1] } : START;
  });
  // a link to another chapter while Home is open
  useEffect(() => {
    const onHash = () => {
      const h = fromHash();
      if (!h) return;
      setSlot(h[0]);
      setTab((m) => ({ ...m, [h[0]]: h[1] }));
      scrollTo({ top: 0 });
    };
    // pages stay mounted, so coming back to Home through a link reads the address again
    onHash();
    const onOpen = (e: Event) => {
      const h = HASH[(e as CustomEvent<string>).detail];
      if (!h) return;
      setSlot(h[0]);
      setTab((m) => ({ ...m, [h[0]]: h[1] }));
      scrollTo({ top: 0 });
    };
    addEventListener("hashchange", onHash);
    addEventListener("vc:open-tab", onOpen);
    return () => {
      removeEventListener("hashchange", onHash);
      removeEventListener("vc:open-tab", onOpen);
    };
  }, []);
  const bell = useBellCount();
  const way = usePartsWay();
  const facts = useTripFacts();
  const looking = facts.looking;
  // with no place the inbox is quiet, so the badge says nothing new either (no conflicts, 2026-12-22)
  const count = looking ? 0 : bell;
  const as = (x: Tab) =>
    looking && x.looking
      ? { ...x, ...x.looking, body: x.looking.body ?? x.body }
      : !facts.hasDates && x.undated
        ? { ...x, label: x.undated }
        : x;
  const row = useRef<HTMLDivElement>(null);
  const here = SLOTS.find((s) => s.id === slot)!;
  const open = as(here.tabs.find((x) => x.id === tab[slot]) ?? here.tabs[0]);
  const Body = open.body;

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
              {as(x).label}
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
        {/* a chapter's blocks get their own second row of tabs (ARPIT picked way A, 2026-12-22);
            /preview/blocks can still try the other ways */}
        <PartsWay.Provider value={way ?? "row"}>
          {/* rendered as a component, so each tab's hooks stay its own */}
          {open.id === "inbox" ? (
            <div className={b.chats}>
              <Body />
            </div>
          ) : (
            <Body />
          )}
        </PartsWay.Provider>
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
