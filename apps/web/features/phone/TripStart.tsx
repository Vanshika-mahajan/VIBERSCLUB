"use client";

import { useEffect, useRef, useState } from "react";
import { actions, useDemo } from "@/lib/demo/store";
import { places, trip, useTrip } from "./trip";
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
  const open = !!t && !t.skipped && (t.editing || !t.place || !me.dateFrom);
  if (!open) return null;
  return (
    <Step
      key={String(t.editing)}
      startPlace={t.place}
      from0={me.dateFrom}
      to0={me.dateTo}
    />
  );
}

function Step({
  startPlace,
  from0,
  to0,
}: {
  startPlace: string;
  from0: string;
  to0: string;
}) {
  const [place, setPlace] = useState(startPlace);
  const [from, setFrom] = useState(from0);
  const [to, setTo] = useState(to0);
  // only ever drawn in the browser (useTrip is null while prerendering), so reading the clock is safe
  const [today] = useState(() => iso(new Date()));
  const first = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    first.current?.focus();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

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
  const ready = !!place && !!from && !!to && to >= from;

  return (
    <div
      className={s.step}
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
        <p className={s.sub}>
          Tell us where and when. We&apos;ll find who&apos;s there with you.
        </p>

        <label className={s.pick}>
          <span>Place</span>
          <select
            ref={first}
            value={place}
            onChange={(e) => setPlace(e.target.value)}
          >
            <option value="" disabled>
              Choose a place
            </option>
            {places.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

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

        <button
          type="button"
          className={s.go}
          disabled={!ready}
          onClick={() => {
            actions.updateMe({ dateFrom: from, dateTo: to });
            trip.setPlace(place);
          }}
        >
          {ready
            ? `Find my people in ${place.split(",")[0]}`
            : "Pick a place and dates"}
        </button>
        <button type="button" className={s.skip} onClick={() => trip.skip()}>
          Just looking around
        </button>
      </div>
    </div>
  );
}
