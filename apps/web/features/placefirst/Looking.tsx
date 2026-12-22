"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { trip } from "@/features/phone/trip";
import { usePlaceFirst } from "./PlaceFirst";
import s from "./placefirst.module.css";

/**
 * "Just looking around" (ARPIT, 2026-12-22): a window into the club, nothing personal. Plans show
 * from every place with their town, Who's in town becomes the club's places this week, the group
 * chat is a locked preview, and anything that needs a place asks "Where?" only when it's tapped.
 * Sample counts until the API counts real Vibers per place.
 */

/** the town of each sample plan on the phone Home */
export const planTown: Record<string, string> = {
  bonfire: "Arambol, Goa",
  sunrise: "Arambol, Goa",
  shack: "Vagator, Goa",
  walk: "Kasol",
  swim: "Arambol, Goa",
  camp: "Kasol",
};

/** busiest first; the places list in trip.ts stays the source of names */
export const around = [
  { place: "Manali", n: 14, plans: 9, line: "Snow, cafés, a bonfire most nights", faces: ["tara", "kabir", "ira"] },
  { place: "Arambol, Goa", n: 11, plans: 6, line: "Sunsets with an audience", faces: ["rohan", "jas", "zara"] },
  { place: "Kasol", n: 7, plans: 4, line: "River, trails, long breakfasts", faces: ["nikhil", "sana"] },
  { place: "Rishikesh", n: 6, plans: 2, line: "Rafting by day, aarti by night", faces: ["dev", "leela"] },
  { place: "Hampi", n: 4, plans: 1, line: "Boulders and bicycles", faces: ["arjun"] },
  { place: "Spiti", n: 3, plans: 1, line: "Far. Worth it.", faces: ["omar"] },
];

/** Who's in town, for someone with no place: where the club is this week */
export function ClubAround({ faces }: { faces?: (ids: string[]) => ReactNode }) {
  return (
    <section id="ph-vibers" className={s.around} aria-labelledby="pf-around-h">
      <h2 id="pf-around-h">Where the club is this week</h2>
      <p className={s.aroundSub}>Tap a place to see who&apos;s there.</p>
      <ul>
        {around.map((a, i) => (
          <li key={a.place}>
            <button type="button" onClick={() => trip.setPlace(a.place)}>
              <span>
                <b>
                  {a.place}
                  {i === 0 && <em className={s.busy}>Busy</em>}
                </b>
                <small>{a.line}</small>
                {faces && <span className={s.aroundFaces}>{faces(a.faces)}</span>}
              </span>
              <span className={s.aroundN}>
                {a.n}
                <small>Vibers</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

const peek = [
  { who: "Rohan", text: "Landed. Warmer than the weather app promised." },
  { who: "Jas", text: "Anyone know a café that opens before 9?" },
  { who: "Tara", text: "The blue one behind the bakery. Get the chai." },
];

/** the group chat's spot for a looker: you can see it's lively, not what's said */
export function LockedChat() {
  const pf = usePlaceFirst();
  // outside the place-first demo (/home), the trip question asks where
  const pick = () => (pf ? pf.askWhere(() => pf.askDates("chat")) : trip.change());
  return (
    <section id="ph-chats" className={s.card} aria-labelledby="pf-locked-h">
      <h3 id="pf-locked-h">Every place has a group chat</h3>
      <p>Cab splits, sunset polls, who&apos;s up for what. Pick a place and you&apos;re in its group.</p>
      <div className={s.peek} aria-hidden="true">
        {peek.map((m) => (
          <p key={m.who}>
            <b>{m.who}</b> {m.text}
          </p>
        ))}
      </div>
      <div className={s.cardRow}>
        <button type="button" className="btn" onClick={pick}>
          Pick a place, join its group
        </button>
      </div>
    </section>
  );
}

/** "Where?": asked only when something needs a place (Connect, Say hi, the group chat) */
export function WhereSheet({ onPick, onClose }: { onPick: (place: string) => void; onClose: () => void }) {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    first.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [onClose]);
  return (
    <div className={s.scrim} onClick={onClose}>
      <div
        className={s.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pf-where-h"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="pf-where-h" className={s.sheetH}>
          Where?
        </h2>
        <p className={s.sheetSub}>So you meet people you&apos;ll actually run into. Change it any time.</p>
        <ul className={s.where}>
          {around.map((a, i) => (
            <li key={a.place}>
              <button ref={i === 0 ? first : undefined} type="button" onClick={() => onPick(a.place)}>
                {a.place}
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className={s.later}
          onClick={() => {
            onClose();
            trip.change();
          }}
        >
          Somewhere else
        </button>
        <button type="button" className={s.later} onClick={onClose}>
          Not now
        </button>
      </div>
    </div>
  );
}
