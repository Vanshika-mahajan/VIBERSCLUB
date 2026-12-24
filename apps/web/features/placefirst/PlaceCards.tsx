"use client";

import { useTripFacts } from "./facts";
import { trip } from "@/features/phone/trip";
import { placeFirst, usePlaceFirst } from "./PlaceFirst";
import p from "@/features/phone/phone.module.css";
import s from "./placefirst.module.css";

const days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

/** the day of a sample plan's "Sat, 5:40 AM" or "Tonight, 8 PM": the next one, today included */
export function planDay(when: string, now = new Date()): Date {
  const w = when.slice(0, 3).toLowerCase();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (w === "tom") d.setDate(d.getDate() + 1);
  const i = days.indexOf(w);
  if (i >= 0) d.setDate(d.getDate() + ((i - d.getDay() + 7) % 7));
  return d;
}

/** what a follower hears about (sample until the API sends real nudges) */
const nudges = (where: string) => [
  `A bonfire night in ${where} this Saturday. 9 going so far.`,
  "Someone is splitting a cab from the bus stand.",
  `A Viber you'd like just landed in ${where}.`,
];

/**
 * The group chat's spot when there is a place but no dates (ARPIT, 2026-12-22): the group is everyone
 * on your dates, so it opens when you add them. Until then you can follow the place (idea 5).
 */
export function PlaceChat() {
  const pf = usePlaceFirst();
  const facts = useTripFacts();
  const where = facts.where;
  // outside the place-first demo (/home), the trip question asks for the dates
  const open = () =>
    pf
      ? pf.askDates("chat", () => setTimeout(() => document.getElementById("ph-chats")?.scrollIntoView({ block: "start" }), 50))
      : trip.change();

  if (pf?.following)
    return (
      <section id="ph-chats" className={s.card} aria-label={`Following ${where}`}>
        <h3>Following {where}</h3>
        <p>No dates, no pressure. We&apos;ll nudge you when something good comes up, like:</p>
        <ul>
          {nudges(where).map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
        <div className={s.cardRow}>
          <button type="button" className={p.btn2} onClick={open}>
            Add dates, join the group
          </button>
          <button type="button" className={p.btn2} onClick={() => placeFirst.follow(facts.place, false)}>
            Unfollow
          </button>
        </div>
      </section>
    );

  return (
    <section id="ph-chats" className={s.card} aria-label={`${where} group chat`}>
      <h3>The {where} group</h3>
      <p>
        Everyone in {where} at the same time as you, in one chat. Cab splits, sunset polls, who&apos;s up for what. Tell us
        when and you&apos;re in.
      </p>
      <div className={s.cardRow}>
        <button type="button" className="btn" onClick={open}>
          Add dates, join the group
        </button>
        {pf && (
          <button type="button" className={p.btn2} onClick={() => placeFirst.follow(facts.place, true)}>
            Just follow {where}
          </button>
        )}
      </div>
    </section>
  );
}
