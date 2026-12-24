"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Opening } from "@/features/home/Opening";
import { actions, useDemo } from "@/lib/demo/store";
import { isOpen, places, SOON, trip, useTrip } from "./trip";
import { PlaceBar } from "@/features/placefirst/PlaceBar";
import { usePlaceFirst } from "@/features/placefirst/PlaceFirst";
import s from "./trip.module.css";

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/**
 * The very first thing a Viber sees in the club (ARPIT, 2026-12-20): where are you headed, and when.
 * Everything after it (who is in town, plans, Vibers on your dates) follows the answer.
 */
export function TripStart() {
  const t = useTrip();
  const me = useDemo((x) => x.me);
  // the start keeps playing for a moment after the answer is saved, until the spark opens the club
  const [leaving, setLeaving] = useState(false);
  const open = !!t && !t.skipped && (t.editing || !t.place || !me.dateFrom);
  if (!t || (!open && !leaving)) return null;
  // changing the trip later is just the question; the first time it sits on the two Vibers
  if (t.editing)
    return (
      <Step key="edit" startPlace={t.place} from0={me.dateFrom} to0={me.dateTo} />
    );
  return (
    <Start
      onLeave={() => setLeaving(true)}
      onGone={() => setLeaving(false)}
      startPlace={t.place}
      from0={me.dateFrom}
      to0={me.dateTo}
    />
  );
}

/** how long the pair take to meet, spark and break into stardust once you answer */
const PLAY_MS = 4400;
const PLAY_TO = 0.56;
/** [share of the time, progress]: meet by 40%, the spark until 72%, stardust to the end */
const BEATS: [number, number][] = [
  [0, 0],
  [0.4, 0.3],
  [0.72, 0.42],
  [1, PLAY_TO],
];

/**
 * The first visit (ARPIT, 2026-12-20): the two Vibers from Home's opening stand on their scene with
 * the trip question. Nothing scrolls. Once you answer (or just look around) the question fades and the
 * scene plays by itself: they reach for each other, their fingertips spark, the sky breaks into
 * stardust and the club shows through. It plays once; after that Home opens straight away.
 */
function Start({
  onLeave,
  onGone,
  ...step
}: {
  onLeave: () => void;
  onGone: () => void;
  startPlace: string;
  from0: string;
  to0: string;
}) {
  return (
    <StartScene onLeave={onLeave} onGone={onGone}>
      <SceneStep {...step} />
    </StartScene>
  );
}

function SceneStep(step: { startPlace: string; from0: string; to0: string }) {
  const finish = useSceneFinish();
  return <Step {...step} onScene onFinish={finish} />;
}

type Finish = (save: () => void) => void;
const SceneFinish = createContext<Finish>((save) => save());
/** inside StartScene: saves the answer, then plays the pair meeting and opens the club */
export const useSceneFinish = () => useContext(SceneFinish);

/** the pair on their scene with a question over them; `finish` saves the answer and plays them meeting */
export function StartScene({
  onLeave,
  onGone,
  children,
}: {
  onLeave: () => void;
  onGone: () => void;
  children: ReactNode;
}) {
  const drive = useRef<number | null>(0);
  const box = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const finish = (save: () => void) => {
    onLeave();
    save();
    scrollTo({ top: 0 });
    setPlaying(true);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return onGone();
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / PLAY_MS);
      // they glide together and meet, the spark gets its moment, then the stardust drifts off
      const at = BEATS.findIndex(([t]) => t >= k);
      const [t1, p1] = BEATS[Math.max(0, at - 1)],
        [t2, p2] = BEATS[Math.max(0, at)];
      const u = t2 > t1 ? (k - t1) / (t2 - t1) : 1;
      const p = p1 + (p2 - p1) * (u * u * (3 - 2 * u));
      drive.current = p;
      // the club shows through as the last of the stardust drifts off
      if (box.current) box.current.style.opacity = String(1 - Math.max(0, (p - 0.44) / (PLAY_TO - 0.44)));
      if (k < 1) raf.current = requestAnimationFrame(tick);
      else onGone();
    };
    raf.current = requestAnimationFrame(tick);
  };
  return (
    <div ref={box} className={s.start}>
      <Opening drive={drive} />
      {!playing && <SceneFinish.Provider value={finish}>{children}</SceneFinish.Provider>}
    </div>
  );
}

function Step({
  startPlace,
  from0,
  to0,
  onScene = false,
  onFinish = (save) => save(),
}: {
  startPlace: string;
  from0: string;
  to0: string;
  /** sits over the two Vibers on the first visit */
  onScene?: boolean;
  onFinish?: (save: () => void) => void;
}) {
  const [place, setPlace] = useState(startPlace);
  const [from, setFrom] = useState(from0);
  const [to, setTo] = useState(to0);
  // only ever drawn in the browser (useTrip is null while prerendering), so reading the clock is safe
  const [today] = useState(() => iso(new Date()));
  const first = useRef<HTMLInputElement>(null);
  const typed = place.trim();
  const exact = places.some((p) => p.toLowerCase() === typed.toLowerCase());
  // the list narrows as you type; a place we don't list yet is fine too
  const shown =
    exact || !typed
      ? places
      : places.filter((p) => p.toLowerCase().includes(typed.toLowerCase()));

  // on the scene the list opens under the box while you're in it, so the pair stay in sight
  const [inPick, setInPick] = useState(false);
  const listOn = !onScene || inPick;
  useEffect(() => {
    if (!onScene) first.current?.focus();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [onScene]);

  const quick = (startIn: number, nights: number) => {
    const now = new Date();
    const start = addDays(now, startIn);
    setFrom(iso(start));
    setTo(iso(addDays(start, nights)));
  };
  const weekend = () => {
    const now = new Date();
    const toSat = (6 - now.getDay() + 7) % 7;
    quick(toSat === 0 && now.getDay() === 6 ? 0 : toSat, 1);
  };
  // Safari can show today in an empty From box, so a trip with only an end date starts today
  const start = from || (to ? today : "");
  const end = to || start;
  const problem = !typed
    ? "Somewhere first. Type a place or pick one."
    : !isOpen(typed)
      ? `We're in Manali for now. ${SOON}.`
    : !start
      ? "Now the dates. Roughly is fine."
      : end < start
        ? "That trip ends before it starts."
        : "";
  // the button always works (ARPIT: Ready to be a Viber, in Mela magenta); tapped too early, it says what's missing
  const [tried, setTried] = useState(false);

  return (
    <div
      className={onScene ? `${s.step} ${s.onScene}` : s.step}
      role="dialog"
      aria-modal="true"
      aria-labelledby="trip-q"
    >
      <div className={s.inner}>
        <span className={s.logo}>
          <b>VIBERS</b> CLUB
        </span>
        <h2 id="trip-q" className={s.q}>
          Where are you headed?
        </h2>
        {!onScene && (
          <p className={s.sub}>
            Tell us where and when. We&apos;ll find who&apos;s there with you.
          </p>
        )}

        <div
          className={s.pick}
          onFocus={() => setInPick(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setInPick(false);
          }}
        >
          <label htmlFor="trip-place">Place</label>
          <input
            id="trip-place"
            ref={first}
            type="text"
            aria-describedby="trip-places"
            autoComplete="off"
            placeholder={onScene ? "Type a place, or tap for the list" : "Type a place, or pick one below"}
            value={place}
            onChange={(e) => setPlace(e.target.value)}
          />
          <ul
            id="trip-places"
            aria-label="Places"
            className={s.list}
            hidden={!listOn}
            // Safari doesn't focus a tapped button, so the box would lose focus and close the list
            // before the tap lands; keeping focus in the box lets the pick go through
            onMouseDown={(e) => e.preventDefault()}
          >
            {shown.map((p) => (
              <li key={p}>
                <button type="button" aria-pressed={place === p} onClick={() => {
                    setPlace(p);
                    setInPick(false);
                    first.current?.blur();
                  }}>
                  {p}
                </button>
              </li>
            ))}
            {/* Manali first: other places are coming, unnamed (ARPIT, 2026-12-24) */}
            <li className={s.soon}>{typed && !exact ? `Not there yet. ${SOON}.` : `${SOON}.`}</li>
          </ul>
        </div>

        <h3 className={s.when}>When?</h3>
        <div className={s.quick}>
          <button type="button" onClick={weekend}>
            This weekend
          </button>
          <button type="button" onClick={() => quick(7, 4)}>
            Next week
          </button>
          <button type="button" onClick={() => quick(0, 3)}>
            I&apos;m already here
          </button>
        </div>
        <div className={s.dates}>
          <label>
            <span>From</span>
            <input
              type="date"
              value={from}
              min={today || undefined}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            <span>To</span>
            <input
              type="date"
              value={to}
              min={from || today || undefined}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
        </div>

        <p className={s.nudge} role="status">
          {tried ? problem : ""}
        </p>
        <button
          type="button"
          className={s.go}
          onClick={() => {
            if (problem) {
              setTried(true);
              if (!typed) first.current?.focus();
              return;
            }
            onFinish(() => {
              actions.updateMe({ dateFrom: start, dateTo: end });
              // Manali first: "manali" or an area of it ("Kasol") is saved as Manali (2026-12-24)
              trip.setPlace(isOpen(typed) ? "Manali" : typed);
              // land on Home with the trip line at the top, where it lives from now on
              scrollTo({ top: 0 });
            });
          }}
        >
          Ready to be a Viber
        </button>
        <button type="button" className={s.skip} onClick={() => onFinish(() => trip.skip())}>
          Just looking around
        </button>
      </div>
    </div>
  );
}

/** your trip, the first line of the phone Home, one tap to change it */
export function TripBar() {
  const t = useTrip();
  const me = useDemo((x) => x.me);
  const pf = usePlaceFirst();
  if (!t) return <div className={s.bar} aria-hidden="true" />;
  if (pf) return <PlaceBar />;
  const short = (d: string) =>
    new Date(`${d}T00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  const set = !!t.place && !!me.dateFrom;
  return (
    <div className={s.bar}>
      <span>
        <small>Your trip</small>
        <b>
          {set
            ? `${t.place}, ${short(me.dateFrom)} to ${short(me.dateTo || me.dateFrom)}`
            : "Not picked yet"}
        </b>
      </span>
      <button type="button" onClick={() => trip.change()}>
        {set ? "Change" : "Pick where and when"}
      </button>
    </div>
  );
}
