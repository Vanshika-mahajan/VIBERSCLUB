"use client";

import { trip } from "@/features/phone/trip";
import { useDemo } from "@/lib/demo/store";
import { usePlaceFirst, usePlaceState } from "./PlaceFirst";
import { areaLabel } from "./areas";
import { around } from "./Looking";
import t from "@/features/phone/trip.module.css";
import s from "./placefirst.module.css";

const moodLine = { "": "Dates whenever you like", here: "Here now", soon: "Going soon", dreaming: "Just dreaming, following it" };

/** the trip line in the place-first demo: the place always, dates only once they exist */
export function PlaceBar() {
  const pf = usePlaceFirst()!;
  const me = useDemo((x) => x.me);
  const { area } = usePlaceState();
  const short = (d: string) => new Date(`${d}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  if (!pf.place)
    return (
      <div className={t.bar}>
        <span>
          <small>Your trip · {around.reduce((n, a) => n + a.plans, 0)} plans this weekend</small>
          <b>Just looking around</b>
        </span>
        <button type="button" onClick={() => trip.change()}>
          Pick a place
        </button>
      </div>
    );
  return (
    <div className={t.bar}>
      <span>
        <small>
          Your trip ·{" "}
          <button type="button" className={s.inline} onClick={() => trip.change()}>
            Change place
          </button>
        </small>
        <b>
          {pf.place}
          {area ? ` · ${areaLabel(area)}` : ""}
          {pf.hasDates ? `, ${short(me.dateFrom)} to ${short(me.dateTo || me.dateFrom)}` : `. ${moodLine[pf.mood]}`}
        </b>
      </span>
      <button type="button" onClick={() => pf.askDates("bar")}>
        {pf.hasDates ? "Change dates" : "Add dates"}
      </button>
    </div>
  );
}
