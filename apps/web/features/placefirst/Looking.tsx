"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { SOON, trip } from "@/features/phone/trip";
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
  bonfire: "Manali",
  sunrise: "Manali",
  shack: "Manali",
  walk: "Manali",
  swim: "Manali",
  camp: "Manali",
};

/** the Manali area of each sample plan on the phone Home (2026-12-24) */
export const planArea: Record<string, string> = {
  bonfire: "old_manali",
  sunrise: "old_manali",
  shack: "old_manali",
  walk: "vashisht",
  swim: "old_manali",
  camp: "solang",
};

/** busiest first; the places list in trip.ts stays the source of names */
// Manali first (ARPIT, 2026-12-24): one open place; the rest are "coming soon", unnamed
export const around = [
  { place: "Manali", n: 41, plans: 23, line: "Snow, cafés, a bonfire most nights", faces: ["tara", "kabir", "ira", "rohan", "jas"] },
];

/** Who's in town, for someone with no place: where the club is this week */
export function ClubAround({ faces }: { faces?: (ids: string[]) => ReactNode }) {
  return (
    <section id="ph-vibers" className={s.around} aria-labelledby="pf-around-h">
      <h2 id="pf-around-h">Where the club is this week</h2>
      <p className={s.aroundSub}>Tap it to see who&apos;s there.</p>
      <ul>
        {around.map((a, i) => (
          <li key={a.place}>
            <button type="button" onClick={() => trip.setPlace(a.place)}>
              <span>
                <b>
                  {a.place}
                  {i === 0 && around.length > 1 && <em className={s.busy}>Busy</em>}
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
        <li className={s.soonRow}>{SOON}.</li>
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
      <h3 id="pf-locked-h">Manali has a group chat</h3>
      <p>Cab splits, sunset polls, who&apos;s up for what. Pick Manali and you&apos;re in.</p>
      <div className={s.peek} aria-hidden="true">
        {peek.map((m) => (
          <p key={m.who}>
            <b>{m.who}</b> {m.text}
          </p>
        ))}
      </div>
      <div className={s.cardRow}>
        <button type="button" className="btn" onClick={pick}>
          Pick Manali, join the group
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
        <p className={s.sheetSub}>{SOON}.</p>
        <button type="button" className={s.later} onClick={onClose}>
          Not now
        </button>
      </div>
    </div>
  );
}
