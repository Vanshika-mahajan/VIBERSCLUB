"use client";

/* eslint-disable @next/next/no-img-element -- one small fixed picture (the table card), as elsewhere in the daily cards */

import { genderOf } from "@/lib/demo/journey";
import { joinRule } from "@/lib/demo/trust";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { firstName, viberById } from "@/lib/demo/people";
import { allPlans, isIn, planStatus, usePlansState, type Plan } from "@/lib/demo/plans";
import { useDemo } from "@/lib/demo/store";
import { interestById } from "@/lib/taxonomy";
import { useJoin } from "./Today";
import { planPhoto, seed, storyLine } from "./daily";
import { StayInTouch as Touch } from "@/features/plans/StayInTouch";
import m from "./more.module.css";
import s from "./today.module.css";

/**
 * Ideas from ARPIT's screens (2026-12-24), added into Today as it is: "Ask Vibey for ideas", a reason on
 * the boredom cure, a table card to find your group at the meeting point, and "Stay in touch?" after a
 * plan, where a chat opens only if both pick each other. ARPIT: "just add whatever will work with what we
 * already have". Sample data; the API makes these real later.
 */

const H = 3_600_000;
const words: Record<Plan["kind"], string[]> = {
  cafe: ["café", "cafe", "coffee", "chai", "quiet", "work", "laptop", "breakfast"],
  hike: ["hike", "walk", "trek", "waterfall", "outdoors", "active", "morning"],
  sunset: ["sunset", "view", "photo", "quiet", "evening", "river"],
  jam: ["music", "guitar", "jam", "song", "sing", "open mic", "night", "party"],
  food: ["food", "eat", "momos", "dinner", "lunch", "hungry", "thali"],
  other: ["anything", "bored", "new", "people", "meet"],
};

function useSoon(now: number, within = 48) {
  const ps = usePlansState();
  return useMemo(
    () =>
      allPlans(ps, now)
        .filter((p) => p.hostId !== "me" && !isIn(ps, p) && planStatus(p, now) !== "ended" && p.startsAt - now < within * H)
        .sort((a, b) => a.startsAt - b.startsAt),
    [ps, now, within],
  );
}

/** why a plan suits you: an interest you share with its host, or when it starts */
export function useWhy() {
  const mine = useDemo((d) => d.me.interests);
  return (p: Plan) => {
    const host = viberById[p.hostId];
    const shared = host?.interests.find((i) => mine.includes(i));
    if (host && shared) return `You and ${firstName(host)} both picked ${(interestById[shared]?.label ?? shared).toLowerCase()}.`;
    return `${storyLine[p.kind]}`;
  };
}

const time = (p: Plan) =>
  new Date(p.startsAt).toLocaleTimeString("en-US", new Date(p.startsAt).getMinutes() ? { hour: "numeric", minute: "2-digit" } : { hour: "numeric" });

/* ---------- Ask Vibey for ideas ---------- */

export function AskVibey({ now }: { now: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={s.ask} onClick={() => setOpen(true)}>
        <span>Ask Vibey for ideas</span>
        <span aria-hidden="true">↗</span>
      </button>
      {open && createPortal(<AskSheet now={now} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function AskSheet({ now, onClose }: { now: number; onClose: () => void }) {
  const plans = useSoon(now);
  const join = useJoin();
  const why = useWhy();
  const ps = usePlansState();
  const [q, setQ] = useState("");
  const [asked, setAsked] = useState("");
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    box.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [onClose]);
  const found = useMemo(() => {
    const t = asked.toLowerCase();
    if (!t) return [];
    const score = (p: Plan) =>
      words[p.kind].filter((w) => t.includes(w)).length * 3 + (t.split(/\W+/).some((w) => w.length > 3 && p.title.toLowerCase().includes(w)) ? 4 : 0);
    const hits = plans.filter((p) => score(p) > 0).sort((a, b) => score(b) - score(a) || a.startsAt - b.startsAt);
    return (hits.length ? hits : plans).slice(0, 3);
  }, [asked, plans]);

  return (
    <div className={m.scrim} role="dialog" aria-modal="true" aria-label="Ask Vibey" onClick={onClose}>
      <div className={m.slot} onClick={(e) => e.stopPropagation()}>
        <div className={m.slotTop}>
          <b>Ask Vibey</b>
          <button type="button" className={m.x} onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <form
          className={s.askForm}
          onSubmit={(e) => {
            e.preventDefault();
            setAsked(q.trim());
          }}
        >
          <input
            ref={box}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Something quiet with music"
            aria-label="What are you in the mood for?"
          />
          <button type="submit" className="btn">
            Ask
          </button>
        </form>
        {!asked ? (
          <div className={s.askIdeas}>
            {["Something quiet", "Music tonight", "A sunset spot", "I'm hungry"].map((x) => (
              <button
                key={x}
                type="button"
                onClick={() => {
                  setQ(x);
                  setAsked(x);
                }}
              >
                {x}
              </button>
            ))}
          </div>
        ) : found.length === 0 ? (
          <p className={s.askNone}>Nothing open in the next two days. Start one and the club will find you company.</p>
        ) : (
          <ul className={s.askList} aria-live="polite">
            {found.map((p) => (
              <li key={p.id}>
                <b>{p.title}</b>
                <small>
                  {time(p)} · {p.spot}
                </small>
                <span className={s.askWhy}>{why(p)}</span>
                {isIn(ps, p) ? (
                  <small>You&apos;re in.</small>
                ) : (
                  <button type="button" className={s.hi} onClick={() => join(p)}>
                    {joinRule(genderOf(p.hostId)) === "approve" ? "Ask to join" : "Count me in"}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ---------- a table card, to find your group at the meeting point ---------- */

const CODES = ["Pink cassette", "Blue kettle", "Yellow kite", "Green tram", "Red umbrella"];
// every card has its picture (ARPIT, 2026-12-24, "i want a picture for these too"); sources in public/daily/README.md
const PICS: Record<string, string> = {
  "Pink cassette": "/daily/cassette.webp",
  "Blue kettle": "/daily/card-kettle.webp",
  "Yellow kite": "/daily/card-kite.webp",
  "Green tram": "/daily/card-tram.webp",
  "Red umbrella": "/daily/card-umbrella.webp",
};
export const tableCode = (p: Plan) => {
  const n = seed(p.id);
  return { word: CODES[n % CODES.length], table: String((n % 20) + 1).padStart(2, "0") };
};

export function TableCardButton({ plan }: { plan: Plan }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={s.tableBtn} onClick={() => setOpen(true)}>
        Find your group: show the table card
      </button>
      {open && createPortal(<TableCard plan={plan} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

export function TableCard({ plan, onClose }: { plan: Plan; onClose: () => void }) {
  const c = tableCode(plan);
  const [numberOnly, setNumberOnly] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [onClose]);
  return (
    <div className={m.scrim} role="dialog" aria-modal="true" aria-label="Table card" onClick={onClose}>
      <div className={s.ticket} onClick={(e) => e.stopPropagation()}>
        <p className={s.ticketTop}>
          <span>VIBERS CLUB</span>
          <b>Table {c.table}</b>
        </p>
        {/* the card, or just the table number (ARPIT, 2026-12-24, "an option to just have table number") */}
        <div className={s.ticketShow} role="group" aria-label="What to hold up">
          <button type="button" aria-pressed={!numberOnly} onClick={() => setNumberOnly(false)}>
            Card
          </button>
          <button type="button" aria-pressed={numberOnly} onClick={() => setNumberOnly(true)}>
            Table number only
          </button>
        </div>
        {numberOnly ? (
          <span className={s.ticketNumber}>
            <small>Table</small>
            {c.table}
          </span>
        ) : (
          <img src={PICS[c.word]} alt={c.word} className={s.ticketPic} />
        )}
        <h3 className={s.ticketName}>{numberOnly ? "Hold this up" : c.word}</h3>
        <p className={s.ticketWhere}>
          <b>
            {plan.spot} · {time(plan)}
          </b>
          <br />
          {numberOnly ? `Look for someone holding up Table ${c.table}.` : "Look for someone holding up the same card."} Your live location stays private.
        </p>
        <button type="button" className={`btn ${m.wide}`} onClick={onClose}>
          We found each other
        </button>
      </div>
    </div>
  );
}

/* ---------- Stay in touch? after a plan that went well ---------- */

export function StayInTouch({ plan }: { plan: Plan }) {
  // the one Stay in touch, shared with plan chats and events (ARPIT, 2026-12-24)
  return <Touch id={`plan-${plan.id}`} people={[plan.hostId, ...plan.goingIds]} photo={planPhoto(plan)} />;
}
