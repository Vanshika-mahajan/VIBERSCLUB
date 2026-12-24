"use client";

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { actions, getState, useDemo } from "@/lib/demo/store";
import { dateGate } from "@/lib/demo/dateGate";
import { toast } from "@/components/ui";
import { trip as tripStore, useTrip } from "@/features/phone/trip";
import { WhereSheet } from "./Looking";
import t from "@/features/phone/trip.module.css";
import s from "./placefirst.module.css";

/**
 * Place first, dates when they matter (ARPIT, 2026-12-22, "we dont want the user to pre plan the dates"):
 * 1. the start asks only "Where to?", with "Not sure yet?" vibe picks for people with no place;
 * 2. one optional tap after it: here now, going soon, just dreaming;
 * 3. the club opens on that place, and joining a plan or event sets the dates from it;
 * 4. Connect and the group chat ask for dates only if we still have none;
 * 5. "just dreaming" follows the place and gets a nudge when something good comes up.
 * Demo at /preview/place; /home keeps asking for the place and dates together.
 */

export type Mood = "" | "here" | "soon" | "dreaming";
/** `looking`: picked "Show me what's on", so the start stays away until they tap something that needs a place */
/** `area`: where in Manali (an AreaId, or "" for not sure yet; ARPIT, 2026-12-24) */
type Stored = { mood: Mood; follows: string[]; looking: boolean; area: string };

const KEY = "vibers.placefirst.v1";
const blank: Stored = { mood: "", follows: [], looking: false, area: "" };
let state: Stored = blank;
let loaded = false;
const listeners = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...blank, ...(JSON.parse(raw) as Partial<Stored>) };
  } catch {
    /* storage blocked: lasts until reload */
  }
}
function set(next: Stored) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage blocked */
  }
  listeners.forEach((l) => l());
}
export function usePlaceState(): Stored {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => {
      load();
      return state;
    },
    () => blank,
  );
}
export const placeFirst = {
  setMood(mood: Mood, place: string) {
    load();
    // dreamers follow the place, so the club can nudge them later (idea 5)
    const follows = mood === "dreaming" && place && !state.follows.includes(place) ? [...state.follows, place] : state.follows;
    set({ ...state, mood, follows });
  },
  setArea(area: string) {
    load();
    set({ ...state, area });
  },
  look(on: boolean) {
    load();
    set({ ...state, looking: on });
  },
  follow(place: string, on: boolean) {
    load();
    set({ ...state, follows: on ? [...new Set([...state.follows, place])] : state.follows.filter((p) => p !== place) });
  },
};

export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const shortDay = (d: string) =>
  new Date(`${d}T00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

type Ask = { why: "connect" | "chat" | "bar"; then?: () => void };
type WhereAsk = { then?: () => void };
type Ctx = {
  place: string;
  mood: Mood;
  hasDates: boolean;
  /** "Just looking around": no place yet, so the club shows itself instead of a trip */
  looking: boolean;
  following: boolean;
  /** opens the dates sheet; `then` runs once the dates are saved */
  askDates: (why: Ask["why"], then?: () => void) => void;
  /** asks "Where?" for a looker; `then` runs once a place is picked */
  askWhere: (then?: () => void) => void;
  /** a plan or event on this day sets the dates when there are none yet (and its town, for a looker) */
  fillFrom: (day: Date, label: string, place?: string) => void;
};
const PlaceCtx = createContext<Ctx | null>(null);
/** null outside the place-first demo, so every screen behaves as before there */
export const usePlaceFirst = () => useContext(PlaceCtx);

export function PlaceFirstProvider({ children }: { children: ReactNode }) {
  const trip = useTrip();
  const me = useDemo((d) => d.me);
  const st = usePlaceState();
  const [ask, setAsk] = useState<Ask | null>(null);
  const [where, setWhere] = useState<WhereAsk | null>(null);
  const place = trip?.place ?? "";
  const hasDates = !!me.dateFrom;

  // the hooks are only set while this page is on screen; they read the stores directly
  const fillFrom = (day: Date, label: string, town?: string) => {
    const d = iso(day);
    // a looker who joins something is now going there: the plan's town becomes the place
    if (town && !tripStore.peek()) tripStore.setPlace(town);
    if (getState().me.dateFrom) return;
    load();
    const mood = state.mood;
    // here now: the trip runs from today to the plan; otherwise it starts and ends on the plan's day
    const from = mood === "here" ? iso(new Date()) : d;
    actions.updateMe({ dateFrom: from < d ? from : d, dateTo: d });
    if (mood === "dreaming") set({ ...state, mood: "soon" });
    toast(`Your dates are in: ${shortDay(d)}, for ${label.replace(/[.!?]+$/, "")}. Stretch them any time.`);
  };
  useEffect(() => {
    dateGate.hold = (_why, then) => {
      // no place yet: ask where first; `then` comes back here and asks for dates if still needed
      if (!tripStore.peek()) {
        setWhere({ then });
        return true;
      }
      if (getState().me.dateFrom) return false;
      setAsk({ why: "connect", then });
      return true;
    };
    dateGate.fill = (day, label, town) => fillFrom(day, label, town);
    return () => {
      dateGate.hold = null;
      dateGate.fill = null;
      // pages stay mounted after you leave them, so the sheet closes here
      setAsk(null);
      setWhere(null);
    };
  }, []);

  const ctx: Ctx = {
    place,
    mood: st.mood,
    hasDates,
    looking: !!trip && !place,
    following: !!place && st.follows.includes(place),
    askDates: (why, then) => (hasDates && why !== "bar" ? then?.() : setAsk({ why, then })),
    askWhere: (then) => setWhere({ then }),
    fillFrom,
  };
  return (
    <PlaceCtx.Provider value={ctx}>
      {children}
      {where && (
        <WhereSheet
          onClose={() => setWhere(null)}
          onPick={(p) => {
            tripStore.setPlace(p);
            setWhere(null);
            // after the place is in the store, so the gate moves on to dates (or lets it through)
            setTimeout(() => where.then?.(), 0);
          }}
        />
      )}
      {ask && <DatesSheet ask={ask} place={place} mood={st.mood} onClose={() => setAsk(null)} />}
    </PlaceCtx.Provider>
  );
}

/** the only time we ask for dates: when the visitor wants something that needs them */
function DatesSheet({ ask, place, mood, onClose }: { ask: Ask; place: string; mood: Mood; onClose: () => void }) {
  const me = useDemo((d) => d.me);
  const [today] = useState(() => iso(new Date()));
  const [from, setFrom] = useState(me.dateFrom || (mood === "here" ? today : ""));
  const [to, setTo] = useState(me.dateTo);
  const [tried, setTried] = useState(false);
  const first = useRef<HTMLButtonElement>(null);
  const where = place.split(",")[0] || "your place";
  useEffect(() => {
    first.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [onClose]);
  const quick = (startIn: number, nights: number) => {
    const start = addDays(new Date(), startIn);
    setFrom(iso(start));
    setTo(iso(addDays(start, nights)));
  };
  const weekend = () => {
    const now = new Date();
    quick(now.getDay() === 6 ? 0 : (6 - now.getDay() + 7) % 7, 1);
  };
  const start = from || (to ? today : "");
  const end = to || start;
  const problem = !start ? "Roughly is fine. Pick a start." : end < start ? "That trip ends before it starts." : "";
  const copy = {
    connect: [`When are you in ${where}?`, "So they know you'll actually cross paths. Roughly is fine."],
    chat: [`Join the ${where} group`, `The group is everyone in ${where} on your dates. Tell us yours and you're in.`],
    bar: [`When are you in ${where}?`, "Add them whenever. The club shows who overlaps with you."],
  }[ask.why];
  return (
    <div className={s.scrim} onClick={onClose}>
      <div
        className={s.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pf-dates-h"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="pf-dates-h" className={s.sheetH}>
          {copy[0]}
        </h2>
        <p className={s.sheetSub}>{copy[1]}</p>
        <div className={t.quick}>
          <button ref={first} type="button" onClick={() => quick(0, 3)}>
            I&apos;m here now
          </button>
          <button type="button" onClick={weekend}>
            This weekend
          </button>
          <button type="button" onClick={() => quick(7, 4)}>
            Next week
          </button>
        </div>
        <div className={t.dates}>
          <label>
            <span>From</span>
            <input type="date" value={from} min={today} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label>
            <span>To</span>
            <input type="date" value={to} min={from || today} onChange={(e) => setTo(e.target.value)} />
          </label>
        </div>
        <p className={s.nudge} role="status">
          {tried ? problem : ""}
        </p>
        <button
          type="button"
          className={`btn ${s.save}`}
          onClick={() => {
            if (problem) return setTried(true);
            actions.updateMe({ dateFrom: start, dateTo: end });
            if (mood === "dreaming") placeFirst.setMood("soon", place);
            onClose();
            // run after the dates are in the store, so the gate lets it through
            setTimeout(() => ask.then?.(), 0);
          }}
        >
          {ask.why === "connect" ? "Save and connect" : ask.why === "chat" ? "Save and join" : "Save my dates"}
        </button>
        <button type="button" className={s.later} onClick={onClose}>
          Not now
        </button>
      </div>
    </div>
  );
}
