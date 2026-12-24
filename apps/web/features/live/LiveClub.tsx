"use client";

import { usePlanWhere } from "@/features/placefirst/facts";
import { useEffect, useState } from "react";
import { Avatar, toast } from "@/components/ui";
import { useInPreview } from "@/features/polish/polish";
import { OPEN_TAB } from "@/features/home/tabs/sections";
import { genderOf, journeyActions, useJourney } from "@/lib/demo/journey";
import { firstName, viberById } from "@/lib/demo/people";
import { isIn, kindLabel, planActions, spotsLeft, usePlansState, type Plan } from "@/lib/demo/plans";
import { joinRule } from "@/lib/demo/trust";
import { useDemo } from "@/lib/demo/store";
import { playSound } from "@/lib/sound";
import { agoShort, liveSpotsLeft, startsIn, useLive, useLiveRunner, useNow, useSoonPlans } from "./live";
import { planPhoto } from "@/features/daily/daily";
import l from "./live.module.css";

/**
 * Live club, on /preview only (ARPIT, 2026-12-19): what is happening in the club right now. A line of
 * who just joined what (your people first), then the plans you can still make today, soonest first,
 * each with a one-tap Join that cheers back.
 */
export function LiveClub({ title = "Happening now" }: { title?: string }) {
  const preview = useInPreview();
  if (!preview) return null;
  return <Live title={title} />;
}

function Live({ title }: { title: string }) {
  useLiveRunner();
  const { plans, now } = useSoonPlans();
  if (!now || !plans.length) return null;
  return (
    <section className={l.live} aria-label={title}>
      <header className={l.head}>
        <p className={l.tag}>
          <span className={l.tick} aria-hidden="true" />
          Live
        </p>
        <h3 className={l.title}>{title}</h3>
        <p className={l.count}>
          {plans.length} {plans.length === 1 ? "plan" : "plans"} you can still make today
        </p>
      </header>
      <Ticker plans={plans} now={now} />
      <ul className={l.rail}>
        {plans.map((p) => (
          <LiveCard key={p.id} plan={p} now={now} />
        ))}
      </ul>
    </section>
  );
}

/** one line at a time: who just joined what; your people get a Join them */
function Ticker({ plans, now }: { plans: Plan[]; now: number }) {
  const { feed } = useLive();
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => x + 1), 4200);
    return () => clearInterval(t);
  }, []);
  const latest = feed.filter((j) => plans.some((p) => p.id === j.planId));
  // a new join shows at once; otherwise the lines take turns
  const top = latest[0]?.id;
  const [lastTop, setLastTop] = useState(top);
  if (top !== lastTop) {
    setLastTop(top);
    setI(0);
  }
  const clock = useNow();
  if (!latest.length) return null;
  const j = latest[i % Math.min(latest.length, 5)];
  const v = viberById[j.who];
  const p = plans.find((x) => x.id === j.planId)!;
  return (
    <p className={l.ticker} role="status" aria-live="polite" key={`${j.id}-${i}`}>
      <Avatar name={v?.name ?? "Viber"} src={v?.photoUrl} size={26} />
      <span className={l.tickerText}>
        <b>{j.friend ? `${v ? firstName(v) : "A Viber"}, one of your people,` : v ? firstName(v) : "A Viber"}</b> joined{" "}
        <a href={`#live-${p.id}`} className={l.tickerPlan}>
          {p.title}
        </a>
        <span className={l.ago}> · {agoShort(j.at, Math.max(now, clock))}</span>
      </span>
    </p>
  );
}

function LiveCard({ plan: p, now }: { plan: Plan; now: number }) {
  const planWhere = usePlanWhere();
  const s = usePlansState();
  const journey = useJourney();
  const { extra } = useLive();
  const clock = useNow();
  const me = useDemo((d) => d.me);
  const mine = isIn(s, p);
  const left = liveSpotsLeft(spotsLeft(s, p), mine ? [] : extra[p.id]);
  const asked = journey.asked.includes(p.id);
  const rule = joinRule(genderOf(p.hostId));
  const host = viberById[p.hostId];
  const faces = [p.hostId, ...p.goingIds, ...(extra[p.id] ?? [])].slice(-5);
  const [cheer, setCheer] = useState(0);
  // the number of spots flips when it changes
  const [last, setLast] = useState(left);
  const [flip, setFlip] = useState(0);
  if (last !== left) {
    setLast(left);
    setFlip((n) => n + 1);
  }

  const join = () => {
    if (rule === "approve") {
      journeyActions.ask(p.id);
      playSound("connect");
      toast(`Asked ${host ? firstName(host) : "the host"}. You'll hear back in a moment.`);
      return;
    }
    planActions.join(p.id);
    setCheer((n) => n + 1);
    playSound("connect");
    navigator.vibrate?.([14, 40, 22]);
    toast(`You're in: ${p.title}. Say hi in the plan chat.`);
  };

  return (
    <li id={`live-${p.id}`} className={l.card} data-in={mine ? "" : undefined}>
      {/* the plan's own photo on top (ARPIT, 2026-12-24, "add photos here") */}
      <span className={l.photo} style={{ backgroundImage: `url(${planPhoto(p)})` }} aria-hidden="true" />
      <p className={l.when}>
        <span>{startsIn(p, clock || now)}</span>
        <span className={l.kind}>
          {kindLabel(p.kind)} · {planWhere(p)}
        </span>
      </p>
      <h4 className={l.cardTitle}>{p.title}</h4>
      <div className={l.people}>
        <span className={l.faces} role="img" aria-label={`${faces.length} people already in`}>
          {faces.map((id) => (
            <Avatar key={id} name={viberById[id]?.name ?? "Viber"} src={viberById[id]?.photoUrl} size={28} />
          ))}
          {mine && <Avatar name={me.name} size={28} />}
        </span>
        <span className={l.spots} key={flip} data-low={left <= 2 && !mine ? "" : undefined}>
          {mine ? "You're in" : `${left} ${left === 1 ? "spot" : "spots"} left`}
        </span>
      </div>
      <div className={l.action}>
        {mine ? (
          <button type="button" className={`btn-ghost btn-sm ${l.btn}`} onClick={() => dispatchEvent(new CustomEvent(OPEN_TAB, { detail: "plans" }))}>
            Open the plan
          </button>
        ) : asked ? (
          <span className={l.waiting} role="status">
            Waiting for {host ? firstName(host) : "the host"}
          </span>
        ) : (
          <button type="button" className={`btn btn-sm ${l.btn}`} onClick={join} aria-label={`${rule === "approve" ? "Ask to join" : "Join"} ${p.title}`}>
            {rule === "approve" ? "Ask to join" : "Join"}
          </button>
        )}
        {cheer > 0 && <Cheer key={cheer} />}
      </div>
    </li>
  );
}

const BITS = 18;
const COLOURS = ["#d5851f", "#879a6b", "#2a1b13", "#e9b35f"];

/** a burst of paper bits in the palette from the Join button */
function Cheer() {
  return (
    <span className={l.cheer} aria-hidden="true">
      {Array.from({ length: BITS }, (_, i) => {
        const a = (i / BITS) * Math.PI * 2 + (i % 3) * 0.3;
        const d = 46 + (i % 4) * 16;
        return (
          <i
            key={i}
            style={{
              ["--x" as string]: `${Math.cos(a) * d}px`,
              ["--y" as string]: `${Math.sin(a) * d - 24}px`,
              ["--r" as string]: `${(i * 47) % 360}deg`,
              background: COLOURS[i % COLOURS.length],
              animationDelay: `${(i % 5) * 12}ms`,
            }}
          />
        );
      })}
    </span>
  );
}

/** a small floating "Live" pill on Home (/preview): how many plans you can still make; opens Quick plans */
export function LivePill({ hidden = false }: { hidden?: boolean }) {
  const preview = useInPreview();
  if (!preview || hidden) return null;
  return <Pill />;
}

/** true while the phone preview's trip chat is on screen, so the pill never covers it (ARPIT, 2026-12-20) */
function useChatInView() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let io: IntersectionObserver | undefined;
    const t = setInterval(() => {
      const el = document.getElementById("ph-chats");
      if (!el || io) return;
      io = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
      io.observe(el);
    }, 1000);
    return () => {
      clearInterval(t);
      io?.disconnect();
    };
  }, []);
  return on;
}

function Pill() {
  const { plans } = useSoonPlans();
  const chatOn = useChatInView();
  const { feed } = useLive();
  // nudges each time someone joins
  const bump = feed[0]?.id ?? "none";
  if (!plans.length || chatOn) return null;
  return (
    <button type="button" className={l.pill} onClick={() => dispatchEvent(new CustomEvent(OPEN_TAB, { detail: "plans" }))} key={bump}>
      <span className={l.tick} aria-hidden="true" />
      <span>
        <b>Live</b> · {plans.length} {plans.length === 1 ? "plan" : "plans"} today
      </span>
    </button>
  );
}
