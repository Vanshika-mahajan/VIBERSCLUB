"use client";

/* eslint-disable @next/next/no-img-element -- one small fixed picture (the table card), as elsewhere in the daily cards */

import { genderOf } from "@/lib/demo/journey";
import { joinRule } from "@/lib/demo/trust";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "@/components/ui";
import { firstName, viberById } from "@/lib/demo/people";
import { allPlans, isIn, planStatus, usePlansState, type Plan } from "@/lib/demo/plans";
import { useDemo } from "@/lib/demo/store";
import { interestById } from "@/lib/taxonomy";
import { useJoin } from "./Today";
import { seed, storyLine } from "./daily";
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
        {c.word === "Pink cassette" ? (
          <img src="/daily/cassette.webp" alt="" className={s.ticketPic} />
        ) : (
          <span className={s.ticketWord} aria-hidden="true">
            {c.word}
          </span>
        )}
        <h3 className={s.ticketName}>{c.word === "Pink cassette" ? c.word : "Hold this up"}</h3>
        <p className={s.ticketWhere}>
          <b>
            {plan.spot} · {time(plan)}
          </b>
          <br />
          Look for someone holding up the same card. Your live location stays private.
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
  const ids = [plan.hostId, ...plan.goingIds].filter((id) => viberById[id]).slice(0, 4);
  const [picked, setPicked] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  if (!ids.length) return null;
  if (saved)
    return (
      <p className={s.touchDone} role="status">
        Saved. If they pick you too, a chat opens. Nobody sees who you didn&apos;t pick.
      </p>
    );
  return (
    <section className={s.touch} aria-label="Stay in touch">
      <b>Stay in touch?</b>
      <small>Chat opens only if you both say yes. Your choices stay private.</small>
      <ul>
        {ids.map((id) => {
          const v = viberById[id];
          const on = picked.includes(id);
          return (
            <li key={id}>
              <span>{firstName(v)}</span>
              <button
                type="button"
                className={s.hi}
                aria-pressed={on}
                onClick={() => setPicked(on ? picked.filter((x) => x !== id) : [...picked, id])}
              >
                {on ? "✓ Picked" : "Pick"}
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        className={s.upGo}
        onClick={() => {
          setSaved(true);
          if (picked.length) toast(`Saved. ${picked.length === 1 ? "If they say" : "Anyone who says"} yes too, you can chat.`);
        }}
      >
        Save my choices <span className="arrow" aria-hidden="true">→</span>
      </button>
    </section>
  );
}
