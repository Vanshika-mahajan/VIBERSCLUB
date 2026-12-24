"use client";

import { AskVibey, StayInTouch, TableCardButton } from "./Extras";
import { PARKED, useStep } from "./NextDemo";
import { GroupPhoto } from "@/features/plans/GroupDay";
import { usePlanWhere } from "@/features/placefirst/facts";
import { useTripFacts } from "@/features/placefirst/facts";
import Link from "next/link";
import { usePhone } from "@/features/phone/phone";
import { useTrip } from "@/features/phone/trip";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ReactNode } from "react";
import { Avatar, toast } from "@/components/ui";
import { portrait } from "@/features/club/shared";
import { useNow } from "@/features/live/live";
import { OPEN_TAB } from "@/features/home/tabs/sections";
import { hashtag } from "@/features/discover/interpret";
import { firstName, vibers, viberById } from "@/lib/demo/people";
import { overlapDays, parseDay, stayOf } from "@/lib/demo/dates";
import { genderOf, journeyActions, useJourney } from "@/lib/demo/journey";
import { allPlans, isIn, peopleIn, planActions, planStatus, usePlansState, type Plan } from "@/lib/demo/plans";
import { joinRule } from "@/lib/demo/trust";
import { actions, useDemo } from "@/lib/demo/store";
import { playSound } from "@/lib/sound";
import { interestById } from "@/lib/taxonomy";
import { daily, dayOf, questions, seed, storyLine, planPhoto, streak, useDailyState } from "./daily";
import { BoredButton, ClubMap, ClubTexts, PolaroidWall, StampBook, SwipeDeck, TripSquad, WrappedBanner } from "./More";
import { Block } from "@/features/bar/block";
import m from "./more.module.css";
import s from "./today.module.css";

const DAY = 86_400_000;
const openTab = (id: string) => window.dispatchEvent(new CustomEvent(OPEN_TAB, { detail: id }));
const tag = (i: string) => hashtag(interestById[i]?.label ?? i);

/**
 * Today in the club, round two (ARPIT, 2026-12-20: "make it witty, fun, everything in sight, for phones").
 * Ideas taken from other apps and made ours: stories of tonight's plans (Instagram), a scratch card for
 * today's pick (scratch cards, Hinge's daily pick), this-or-that (a tug of war), the trip as a boarding
 * pass with a stub for your days in a row (Apple Wallet, Duolingo), and an Up next line (Uber, Zomato).
 */
export function TodayInTheClub() {
  const now = useNow();
  const phone = usePhone();
  const day = now ? dayOf(now) : "";
  useEffect(() => {
    if (day) daily.visit(day);
  }, [day]);

  return (
    <section className={s.today} aria-labelledby="today-title">
      <div className={s.head}>
        <div>
          <h2 id="today-title" className={s.title}>
            Today in the club
          </h2>
          <p className={s.sub}>New every morning. Like chai, but social.</p>
        </div>
        {now ? <BoredButton now={now} /> : null}
      </div>
      {now ? (
        <>
          {/* the phone bottom bar shows these groups one at a time, as block tabs (ARPIT, 2026-12-22) */}
          <Block id="t-fresh">
          {/* from ARPIT's screens (2026-12-24), added on top of what was here */}
          <AskOnDemo now={now} />
          <Stories now={now} />
          <UpNext now={now} />
          <div className={s.grid}>
            <Scratch now={now} day={day} />
            <ThisOrThat day={day} />
            <Pass now={now} day={day} />
          </div>
          </Block>
          <Block id="t-play">
          <div className={m.grid}>
            <SwipeDeck now={now} />
            <ClubMap now={now} />
            {/* the texts are push notifications, not a card on the page (ARPIT, 2026-12-20) */}
            {!phone && <ClubTexts now={now} />}
          </div>
          </Block>
          <Block id="t-crew">
          <div className={`${m.grid} ${m.two}`}>
            <TripSquad now={now} />
            <StampBook now={now} />
          </div>
          </Block>
          <Block id="t-memories">
          <PolaroidWall now={now} />
          <WrappedBanner now={now} />
          </Block>
        </>
      ) : (
        <div className={s.grid} aria-hidden="true">
          <div className={s.tile} />
          <div className={s.tile} />
          <div className={s.tile} />
        </div>
      )}
    </section>
  );
}

/* ---------- stories: tonight's plans, one tap each ---------- */

export function useJoin() {
  return useCallback((p: Plan) => {
    const host = viberById[p.hostId];
    if (joinRule(genderOf(p.hostId)) === "approve") {
      journeyActions.ask(p.id);
      playSound("connect");
      toast(`Asked ${host ? firstName(host) : "the host"}. Play it cool.`);
      return;
    }
    planActions.join(p.id);
    playSound("connect");
    navigator.vibrate?.([14, 40, 22]);
    toast(`You're in: ${p.title}.`);
  }, []);
}

const when = (p: Plan, now: number) => {
  if (planStatus(p, now) === "now") return "Now";
  const d = new Date(p.startsAt);
  const t = d.toLocaleTimeString("en-US", d.getMinutes() ? { hour: "numeric", minute: "2-digit" } : { hour: "numeric" });
  return new Date(p.startsAt).toDateString() === new Date(now).toDateString() ? t : `Tmrw ${t}`;
};

function Stories({ now }: { now: number }) {
  const ps = usePlansState();
  // the plans in the next day and a half, soonest first; plans you are already in stay too, so the
  // circles never vanish once you have joined everything nearby (ARPIT, 2026-12-21)
  const list = useMemo(
    () =>
      allPlans(ps, now)
        .filter((p) => planStatus(p, now) !== "ended" && p.startsAt - now < 36 * 3_600_000)
        .sort((a, b) => a.startsAt - b.startsAt)
        .slice(0, 8),
    [ps, now],
  );
  // the list is kept as it was when opened, so joining a plan does not shift the stories
  const [open, setOpen] = useState<{ at: number; list: Plan[] } | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const markSeen = useCallback((id: string) => setSeen((x) => (x.includes(id) ? x : [...x, id])), []);
  const close = useCallback(() => setOpen(null), []);
  if (!list.length) return null;
  return (
    <>
      <ul className={s.stories} aria-label="Tonight's plans">
        {list.map((p, i) => (
          <li key={p.id}>
            <button
              type="button"
              className={`${s.story} ${seen.includes(p.id) ? s.seen : ""}`}
              onClick={() => setOpen({ at: i, list })}
              aria-label={`${p.title}, ${when(p, now)}`}
            >
              <span className={s.ring}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={planPhoto(p)} alt="" />
              </span>
              <span className={s.storyTime}>{isIn(ps, p) ? (p.hostId === "me" ? "Yours" : "You're in") : when(p, now)}</span>
              <span className={s.storyName}>{p.spot.split(" ").slice(0, 2).join(" ")}</span>
            </button>
          </li>
        ))}
      </ul>
      {open && createPortal(<Viewer plans={open.list} start={open.at} now={now} onSeen={markSeen} onClose={close} />, document.body)}
    </>
  );
}

function Viewer({ plans, start, now, onSeen, onClose }: { plans: Plan[]; start: number; now: number; onSeen: (id: string) => void; onClose: () => void }) {
  const planWhere = usePlanWhere();
  const [i, setI] = useState(start);
  const [paused, setPaused] = useState(false);
  const ps = usePlansState();
  const journey = useJourney();
  const join = useJoin();
  const p = plans[Math.min(i, plans.length - 1)];
  const closeBtn = useRef<HTMLButtonElement>(null);
  const last = plans.length - 1;
  const next = useCallback(() => {
    if (i >= last) onClose();
    else setI(i + 1);
  }, [i, last, onClose]);
  const prev = () => setI((x) => Math.max(0, x - 1));

  useEffect(() => {
    onSeen(p.id);
  }, [p.id, onSeen]);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(next, 6000);
    return () => clearTimeout(t);
  }, [paused, next]);
  useEffect(() => {
    closeBtn.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [next, onClose]);
  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  const host = viberById[p.hostId];
  const faces = [p.hostId, ...p.goingIds].slice(0, 5);
  const inIt = isIn(ps, p);
  const asked = journey.asked.includes(p.id);
  const approve = joinRule(genderOf(p.hostId)) === "approve";
  const mins = Math.max(0, Math.round((p.startsAt - now) / 60_000));
  const starts = planStatus(p, now) === "now" ? "Happening right now" : mins < 60 ? `Starts in ${mins} min` : `Starts in ${Math.floor(mins / 60)} h ${mins % 60} min`;

  return (
    <div className={s.viewer} role="dialog" aria-modal="true" aria-label={`Plan: ${p.title}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={planPhoto(p)} alt="" className={s.viewerBg} />
      <div className={s.bars} aria-hidden="true">
        {plans.map((x, n) => (
          <span key={x.id}>
            <i key={n === i ? `run-${i}` : x.id} className={n < i ? s.full : n === i ? (paused ? `${s.run} ${s.hold}` : s.run) : ""} />
          </span>
        ))}
      </div>
      <div className={s.viewerTop}>
        <Avatar name={host?.name ?? "Viber"} src={host?.photoUrl} size={34} />
        <span className={s.hostLine}>
          <b>{host ? firstName(host) : "A Viber"}</b> is hosting · {planWhere(p)}
        </span>
        <button ref={closeBtn} type="button" className={s.x} onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>
      <button type="button" className={s.tapPrev} aria-label="Previous plan" onClick={prev} />
      <button
        type="button"
        className={s.tapNext}
        aria-label="Next plan"
        onClick={next}
        onPointerDown={() => setPaused(true)}
        onPointerUp={() => setPaused(false)}
        onPointerLeave={() => setPaused(false)}
      />
      <div className={s.viewerBody}>
        <p className={s.starts}>{starts}</p>
        <h3 className={s.viewerTitle}>{p.title}</h3>
        <p className={s.quip}>{storyLine[p.kind]}</p>
        <div className={s.viewerFaces}>
          {faces.map((id) => (
            <Avatar key={id} name={viberById[id]?.name ?? "Viber"} src={viberById[id]?.photoUrl} size={30} />
          ))}
          <span>{peopleIn(ps, p)} going</span>
        </div>
        {inIt ? (
          <p className={s.inIt}>You&apos;re in. See you there.</p>
        ) : asked ? (
          <p className={s.inIt}>Asked. {host ? firstName(host) : "The host"} decides.</p>
        ) : (
          <button type="button" className={`btn ${s.viewerCta}`} onClick={() => join(p)}>
            {approve ? "Ask to join" : "I'm in"}
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- up next: your plan, tracked like a ride ---------- */

function UpNext({ now }: { now: number }) {
  const ps = usePlansState();
  const st = useDailyState();
  const next = useMemo(
    () =>
      allPlans(ps, now)
        .filter((p) => isIn(ps, p) && planStatus(p, now) !== "ended")
        .sort((a, b) => a.startsAt - b.startsAt)[0],
    [ps, now],
  );
  const done = useMemo(
    () => allPlans(ps, now).find((p) => isIn(ps, p) && p.hostId !== "me" && planStatus(p, now) === "ended" && now - p.startsAt < 2 * DAY && !st.checkins[p.id]),
    [ps, now, st.checkins],
  );
  const [said, setSaid] = useState<"good" | "off" | null>(null);
  const [was, setWas] = useState<Plan | null>(null);

  if (said)
    return (
      <>
      <div className={s.upnext} role="status">
        <span className={s.upLabel}>Noted</span>
        <span className={s.upMain}>{said === "good" ? "Love that. Same crew, new plan?" : "Sorry it wasn't right. Tell us, and someone acts on it."}</span>
        {said === "good" ? (
          <button type="button" className={s.upGo} onClick={() => openTab("plans")}>
            Plan another <span className="arrow" aria-hidden="true">→</span>
          </button>
        ) : (
          <Link href="/plans" className={s.upGo}>
            Raise a flag <span className="arrow" aria-hidden="true">→</span>
          </Link>
        )}
      </div>
      {said === "good" && was && <OnDemo step={8}><GroupPhoto plan={was} /><StayInTouch plan={was} /></OnDemo>}
      </>
    );
  if (done)
    return (
      <>
      <div className={s.upnext}>
        <span className={s.upLabel}>Verdict?</span>
        <span className={s.upMain}>
          <b>{done.title}</b>. How did it go?
        </span>
        <span className={s.how}>
          {(["good", "off"] as const).map((h) => (
            <button
              key={h}
              type="button"
              className={s.hi}
              onClick={() => {
                daily.checkin(done.id, h);
                setWas(done);
                setSaid(h);
              }}
            >
              {h === "good" ? "Would repeat" : "Something was off"}
            </button>
          ))}
        </span>
      </div>
      {next && <OnDemo step={5}><TableCardButton plan={next} /></OnDemo>}
      </>
    );
  if (!next)
    return (
      <button type="button" className={s.upnext} onClick={() => openTab("plans")}>
        <span className={s.upLabel}>Up next</span>
        <span className={s.upMain}>Nothing yet. Your calendar is suspiciously free.</span>
        <span className={s.upGo}>
          Fix that <span className="arrow" aria-hidden="true">→</span>
        </span>
      </button>
    );
  const live = planStatus(next, now) === "now";
  const mins = Math.max(0, Math.round((next.startsAt - now) / 60_000));
  const left = live ? "Now" : mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)}h ${mins % 60}m`;
  return (
    <>
    <button type="button" className={s.upnext} onClick={() => openTab("plans")}>
      <span className={s.upLabel}>Up next</span>
      <span className={s.upMain}>
        <b>{next.title}</b> · {peopleIn(ps, next)} going. {live ? "It's on. Go go go." : "Don't be the late one."}
      </span>
      <span className={s.upWhen}>{left}</span>
    </button>
    {/* how the group finds each other at the meeting point (ARPIT's screens, 2026-12-24) */}
    <OnDemo step={5}><TableCardButton plan={next} /></OnDemo>
    </>
  );
}

/* ---------- today's pick, as a scratch card ---------- */

export function useOnMyDates(now: number) {
  const me = useDemo((d) => d.me);
  const blocked = useDemo((d) => d.blocked);
  return useMemo(() => {
    const today = new Date(now);
    const from = me.dateFrom ? parseDay(me.dateFrom) : today;
    const to = me.dateTo ? parseDay(me.dateTo) : me.dateFrom ? from : new Date(now + 6 * DAY);
    const mine = { from, to };
    return vibers
      .filter((v) => !blocked.includes(v.id))
      .map((v) => {
        const stay = stayOf(v, today);
        const shared = v.interests.filter((i) => me.interests.includes(i));
        return { v, stay, shared, overlap: stay.kind === "local" ? 1 : overlapDays(mine, stay) };
      })
      .filter((x) => x.overlap > 0);
  }, [me, blocked, now]);
}

function Scratch({ now, day }: { now: number; day: string }) {
  const st = useDailyState();
  const connections = useDemo((d) => d.connections);
  const around = useOnMyDates(now);
  const facts = useTripFacts();
  const pick = useMemo(() => {
    const pool = around.filter((x) => !connections[x.v.id]).sort((a, b) => b.shared.length - a.shared.length).slice(0, 6);
    return pool.length ? pool[seed(day) % pool.length] : undefined;
  }, [around, connections, day]);
  const revealed = Boolean(st.revealed[day]);
  const shown = revealed ? around.find((x) => x.v.id === st.revealed[day]) ?? pick : pick;

  if (!shown)
    return (
      <article className={s.tile}>
        <p className={s.label}>Today&apos;s stranger</p>
        <p className={s.big}>You&apos;ve met everyone {facts.crowd}. Overachiever.</p>
      </article>
    );

  const v = shown.v;
  const said = st.saidHi[v.id];
  const shared = shown.shared.length ? shown.shared : v.interests.slice(0, 2);
  return (
    <article className={`${s.tile} ${s.pick}`}>
      <p className={s.label}>Today&apos;s stranger</p>
      <div className={s.card}>
        <div className={s.under} aria-hidden={!revealed}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={v.photoUrl || portrait(v.name)} alt="" className={s.face} style={{ objectPosition: v.photoPosition }} />
          <div className={s.who}>
            <Link href={`/vibers/${v.id}`} className={s.name} tabIndex={revealed ? 0 : -1}>
              {v.name}
            </Link>
            <span>
              {/* only claim what we know: same dates needs dates, a place needs a place */}
              {shown.stay.kind === "local"
                ? "Local legend"
                : facts.hasDates && facts.place
                  ? "Same dates as you"
                  : facts.place
                    ? `Into ${facts.where} too`
                    : "Shares your vibe"}
              {shown.shared.length ? ` · ${shown.shared.length} in common` : ""}
            </span>
          </div>
        </div>
        {!revealed && <ScratchLayer onDone={() => daily.reveal(day, v.id)} />}
      </div>
      {!revealed ? (
        <button type="button" className={s.skip} onClick={() => daily.reveal(day, v.id)}>
          No patience? Just show me
        </button>
      ) : said ? (
        <p className={s.done} role="status">
          {connections[v.id] === "connected" ? (
            <>
              Connected.{" "}
              <Link href={`/chats?with=${v.id}`} className="link">
                Talk {tag(said)}
              </Link>
            </>
          ) : (
            <>Hi sent about {tag(said)}. Now act cool.</>
          )}
        </p>
      ) : (
        <div className={s.chips}>
          <span className={s.ask}>Say hi about</span>
          {shared.map((i) => (
            <button
              key={i}
              type="button"
              className={s.hi}
              onClick={() => {
                daily.sayHi(v.id, i);
                actions.requestConnection(v.id);
                playSound("connect");
              }}
            >
              {tag(i)}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}

/** a foil you rub off with a finger or the mouse; done at about half */
function ScratchLayer({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const moves = useRef(0);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.max(1, Math.round(r.width * dpr));
    c.height = Math.max(1, Math.round(r.height * dpr));
    const x = c.getContext("2d", { willReadFrequently: true });
    if (!x) return;
    x.scale(dpr, dpr);
    const css = getComputedStyle(c);
    x.fillStyle = css.getPropertyValue("--foil").trim() || "#2a0f2e";
    x.fillRect(0, 0, r.width, r.height);
    const ink = css.getPropertyValue("--foil-ink").trim() || "#ffb020";
    x.fillStyle = ink;
    x.globalAlpha = 0.25;
    x.font = "700 14px Inter, sans-serif";
    for (let yy = 20, row = 0; yy < r.height; yy += 28, row++) for (let xx = row % 2 ? 4 : 34; xx < r.width; xx += 60) x.fillText("✦", xx, yy);
    x.globalAlpha = 1;
    x.textAlign = "center";
    x.font = "700 22px Syne, sans-serif";
    x.fillText("Scratch me", r.width / 2, r.height / 2 - 2);
    x.font = "500 13px Inter, sans-serif";
    x.fillText("Gently. They're shy.", r.width / 2, r.height / 2 + 20);
  }, []);

  const rub = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "mouse" && e.buttons !== 1) return;
    const c = e.currentTarget;
    const x = c.getContext("2d", { willReadFrequently: true });
    if (!x) return;
    const r = c.getBoundingClientRect();
    x.globalCompositeOperation = "destination-out";
    x.beginPath();
    x.arc(e.clientX - r.left, e.clientY - r.top, 26, 0, Math.PI * 2);
    x.fill();
    if (++moves.current % 10) return;
    // how much is rubbed off, from a coarse sample of the foil
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let clear = 0;
    let n = 0;
    for (let i = 3; i < d.length; i += 4 * 97) {
      n++;
      if (d[i] === 0) clear++;
    }
    if (clear / n > 0.45) {
      navigator.vibrate?.(20);
      onDone();
    }
  };

  return <canvas ref={ref} className={s.foil} onPointerDown={rub} onPointerMove={rub} aria-hidden="true" />;
}

/* ---------- this or that ---------- */

function ThisOrThat({ day }: { day: string }) {
  const facts = useTripFacts();
  const st = useDailyState();
  const q = questions[seed(`q${day}`) % questions.length];
  const mine = st.answers[day];
  const left = 35 + (seed(`s${day}`) % 31);
  const same = 4 + (seed(`n${day}`) % 17);
  const pct = [left, 100 - left];

  return (
    <article className={`${s.tile} ${s.duel}`}>
      <p className={s.label}>This or that</p>
      <div className={s.sides}>
        {[0, 1].map((i) => (
          <button
            key={i}
            type="button"
            className={`${s.side} ${i ? s.right : s.left} ${mine === i ? s.won : ""}`}
            style={mine === undefined ? undefined : { flexGrow: pct[i] }}
            onClick={() => mine === undefined && daily.answer(day, i as 0 | 1)}
            aria-pressed={mine === i}
            disabled={mine !== undefined}
          >
            <span className={s.sideText}>{q[i]}</span>
            {mine !== undefined && <b className={s.pct}>{pct[i]}%</b>}
          </button>
        ))}
        {mine === undefined && (
          <span className={s.vs} aria-hidden="true">
            or
          </span>
        )}
      </div>
      {mine === undefined ? (
        <p className={s.note}>Pick a side. No pressure. (Some pressure.)</p>
      ) : (
        <>
          <p className={s.verdict}>{q[2 + mine]}</p>
          <p className={s.note}>{same} Vibers {facts.crowd} said the same.</p>
          <button type="button" className={`btn ${s.cta}`} onClick={() => openTab("plans")}>
            Make it a plan
          </button>
        </>
      )}
    </article>
  );
}

/* ---------- the trip as a boarding pass ---------- */

function Pass({ now, day }: { now: number; day: string }) {
  // /preview/phone: the pass flies to the place picked at the start (ARPIT, 2026-12-20)
  const phoneOn = usePhone();
  const tripNow = useTrip();
  // place-first demo: no place picked yet, so the pass goes anywhere
  const looking = useTripFacts().looking;
  const me = useDemo((d) => d.me);
  const st = useDailyState();
  const around = useOnMyDates(now);
  const run = Math.max(1, streak(st.visits, now));
  const fresh = useMemo(() => {
    const n = 1 + (seed(`f${day}`) % 3);
    return around.filter((x) => x.stay.kind === "visiting").slice(seed(day) % 4, (seed(day) % 4) + n);
  }, [around, day]);

  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const from = me.dateFrom ? parseDay(me.dateFrom) : undefined;
  const to = me.dateTo ? parseDay(me.dateTo) : from;
  let boarding = "TBD";
  let status = "";
  if (from && to) {
    const until = Math.round((from.getTime() - today.getTime()) / DAY);
    const total = Math.round((to.getTime() - from.getTime()) / DAY) + 1;
    if (until > 1) [boarding, status] = [`In ${until} days`, "Start packing. Mentally."];
    else if (until === 1) [boarding, status] = ["Tomorrow", "Charge your power bank."];
    else if (today <= to) [boarding, status] = [`Day ${1 - until} of ${total}`, "You're here. Go outside."];
    else [boarding, status] = ["Landed home", "Post-trip blues? Plan the next one."];
  }
  const short = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

  return (
    <article className={s.pass} aria-label="Your trip">
      <div className={s.passMain}>
        <p className={s.passHead}>
          <span>Boarding pass</span>
          <span>Vibers Club</span>
        </p>
        <div className={s.route}>
          <span>
            <small>From</small>
            <b>Your couch</b>
          </span>
          <span className={s.plane} aria-hidden="true">
            ✈
          </span>
          <span>
            <small>To</small>
            <b>{looking ? "Anywhere" : (phoneOn && tripNow?.place) || "Manali"}</b>
          </span>
        </div>
        <div className={s.fields}>
          <span>
            <small>Boarding</small>
            <b>{boarding}</b>
          </span>
          <span>
            <small>Dates</small>
            <b>{from && to ? `${short(from)} to ${short(to)}` : "?"}</b>
          </span>
          <span>
            <small>Co-passengers</small>
            <b>{around.length} Vibers</b>
          </span>
        </div>
        {from ? (
          <>
            <p className={s.status}>{status}</p>
            {fresh.length > 0 && (
              <button type="button" className={s.fresh} onClick={() => openTab("vibers-like-you")}>
                <span className={s.faces} aria-hidden="true">
                  {fresh.map((x) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={x.v.id} src={x.v.photoUrl || portrait(x.v.name)} alt="" style={{ objectPosition: x.v.photoPosition }} />
                  ))}
                </span>
                <span>{fresh.length} new on your dates since yesterday</span>
              </button>
            )}
          </>
        ) : (
          <DatesNow />
        )}
      </div>
      <div className={s.stub}>
        <small>Streak</small>
        <b className={s.runN}>{run}</b>
        <span>{run === 1 ? "day. Come back tomorrow." : "days in a row. Who are you?"}</span>
        <span className={s.dots} aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} className={i < Math.min(run, 7) ? s.on : ""} />
          ))}
        </span>
        <span className={s.barcode} aria-hidden="true" />
      </div>
    </article>
  );
}

function DatesNow() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  return (
    <form
      className={s.dates}
      onSubmit={(e) => {
        e.preventDefault();
        if (a) actions.updateMe({ dateFrom: a, dateTo: b || a });
      }}
    >
      <label>
        <span>Arriving</span>
        <input id="today-from" type="date" className="field" value={a} onChange={(e) => setA(e.target.value)} required />
      </label>
      <label>
        <span>Leaving</span>
        <input id="today-to" type="date" className="field" value={b} min={a || undefined} onChange={(e) => setB(e.target.value)} />
      </label>
      <button type="submit" className={`btn ${s.cta}`}>
        Print my pass
      </button>
    </form>
  );
}

/* ARPIT's screens, one step at a time, only on the /preview/home demo until approved (features/daily/NextDemo.tsx) */
function OnDemo({ step, children }: { step: number; children: ReactNode }) {
  return useStep(step) ? <>{children}</> : null;
}
function AskOnDemo({ now }: { now: number }) {
  return useStep(PARKED) ? <AskVibey now={now} /> : null;
}
