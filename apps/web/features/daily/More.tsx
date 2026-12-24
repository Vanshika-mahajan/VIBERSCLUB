"use client";

import { useWhy } from "./Extras";
import { PARKED, useStep } from "./NextDemo";
import { openGroupChat } from "@/features/phone/chatDoor";
import { useTripFacts } from "@/features/placefirst/facts";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Avatar, toast } from "@/components/ui";
import { portrait } from "@/features/club/shared";
import { OPEN_TAB } from "@/features/home/tabs/sections";
import { hashtag } from "@/features/discover/interpret";
import { firstName, viberById } from "@/lib/demo/people";
import { allPlans, chatFor, isIn, kindLabel, placeLabel, planStatus, usePlansState, type Plan, type PlanKind } from "@/lib/demo/plans";
import { useDemo } from "@/lib/demo/store";
import { areas, interestById, type AreaId } from "@/lib/taxonomy";
import { seed, storyLine, storyPoster } from "./daily";
import { useJoin, useOnMyDates } from "./Today";
import { usePhone } from "@/features/phone/phone";
import m from "./more.module.css";

/**
 * Round three of Today in the club (ARPIT, 2026-12-20: "i like them all"): eight more ideas from other
 * apps, made ours, phone first. An "I'm bored" slot machine, a swipe deck of plans, the trip squad with a
 * two-truths game, a stamp book, a polaroid wall after a plan, Your Manali Wrapped, the club map tonight
 * and the texts the club would send. Everything here is sample data until the API exists.
 */

const H = 3_600_000;
const openTab = (id: string) => window.dispatchEvent(new CustomEvent(OPEN_TAB, { detail: id }));
const nice = (p: Plan, now: number) => {
  if (planStatus(p, now) === "now") return "Happening now";
  const mins = Math.max(0, Math.round((p.startsAt - now) / 60_000));
  return mins < 60 ? `In ${mins} min` : `In ${Math.floor(mins / 60)} h`;
};

/** plans you could still join soon (not yours, not over), soonest first */
function useOpenPlans(now: number, within = 48) {
  const ps = usePlansState();
  return useMemo(
    () =>
      allPlans(ps, now)
        .filter((p) => p.hostId !== "me" && !isIn(ps, p) && planStatus(p, now) !== "ended" && p.startsAt - now < within * H)
        .sort((a, b) => a.startsAt - b.startsAt),
    [ps, now, within],
  );
}

/* ---------- 1. I'm bored: a slot machine that lands on a plan ---------- */

export function BoredButton({ now }: { now: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={m.bored} onClick={() => setOpen(true)}>
        <span aria-hidden="true">🎰</span> I&apos;m bored
      </button>
      {open && createPortal(<Slot now={now} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function Slot({ now, onClose }: { now: number; onClose: () => void }) {
  const plans = useOpenPlans(now, 24);
  const join = useJoin();
  const ps = usePlansState();
  const why = useWhy();
  const demo = useStep(PARKED);
  const [spin, setSpin] = useState(0);
  const [landed, setLanded] = useState(false);
  const pick = plans.length ? seed(`${now}-${spin}`) % plans.length : 0;
  const reel = useMemo(() => Array.from({ length: 6 }, () => plans).flat(), [plans]);
  const [y, setY] = useState(0);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    close.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  useEffect(() => {
    if (!plans.length) return;
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setY(plans.length * 5 + pick)));
    const t = setTimeout(() => {
      setLanded(true);
      navigator.vibrate?.([10, 30, 10, 30, 40]);
    }, 1900);
    return () => {
      cancelAnimationFrame(r);
      clearTimeout(t);
    };
  }, [spin, plans.length, pick]);

  const p = plans[pick];
  return (
    <div className={m.scrim} role="dialog" aria-modal="true" aria-label="I'm bored">
      <div className={m.slot}>
        <div className={m.slotTop}>
          <b>The boredom cure</b>
          <button ref={close} type="button" className={m.x} onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        {!p ? (
          <p>Nothing on right now. Even the valley is napping.</p>
        ) : (
          <>
            <div className={m.window} aria-hidden="true">
              <div className={m.reel} style={{ transform: `translateY(${-y * 64}px)`, transition: y ? "transform 1.8s cubic-bezier(0.15, 0.85, 0.25, 1)" : "none" }}>
                {reel.map((x, i) => (
                  <span key={i}>{x.title}</span>
                ))}
              </div>
            </div>
            <div className={m.slotResult} aria-live="polite">
              {landed && (
                <>
                  <p className={m.slotWhen}>
                    {nice(p, now)} · {placeLabel(p)}
                  </p>
                  <p className={m.slotLine}>{storyLine[p.kind]}</p>
                  {/* why the slot landed here (ARPIT's screens, 2026-12-24) */}
                  {demo && (
                    <p className={m.slotWhy}>
                      <b>Why this one?</b> {why(p)}
                    </p>
                  )}
                  {isIn(ps, p) ? (
                    <p className={m.slotDone}>You&apos;re in. Boredom: defeated.</p>
                  ) : (
                    <button type="button" className={`btn ${m.wide}`} onClick={() => join(p)}>
                      Fine, I&apos;m in
                    </button>
                  )}
                  <button
                    type="button"
                    className={m.again}
                    onClick={() => {
                      setLanded(false);
                      setY(0);
                      setSpin((n) => n + 1);
                    }}
                  >
                    Spin again
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- 2. swipe on plans, not people ---------- */

export function SwipeDeck({ now }: { now: number }) {
  const plans = useOpenPlans(now);
  const join = useJoin();
  const [gone, setGone] = useState<string[]>([]);
  const [dx, setDx] = useState(0);
  const [fly, setFly] = useState<0 | 1 | -1>(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<number | null>(null);
  const deck = plans.filter((p) => !gone.includes(p.id));
  const top = deck[0];

  const decide = (dir: 1 | -1) => {
    if (!top) return;
    setFly(dir);
    if (dir === 1) join(top);
    setTimeout(() => {
      setGone((g) => [...g, top.id]);
      setFly(0);
      setDx(0);
    }, 260);
  };

  return (
    <article className={m.tile}>
      <p className={m.label}>Swipe on plans, not people</p>
      <div className={m.deck}>
        {deck.length === 0 ? (
          <div className={m.empty}>
            <p>You&apos;ve seen every plan. Picky. We respect it.</p>
            <button type="button" className={m.again} onClick={() => setGone([])}>
              Shuffle again
            </button>
          </div>
        ) : (
          deck
            .slice(0, 3)
            .reverse()
            .map((p) => {
              const isTop = p.id === top.id;
              const x = isTop ? (fly ? fly * 420 : dx) : 0;
              return (
                <div
                  key={p.id}
                  className={`${m.card} ${isTop ? m.top : ""}`}
                  style={isTop ? { transform: `translateX(${x}px) rotate(${x / 18}deg)`, transition: dragging ? "none" : "transform 0.26s ease-out" } : undefined}
                  onPointerDown={
                    isTop
                      ? (e) => {
                          start.current = e.clientX;
                          setDragging(true);
                          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                        }
                      : undefined
                  }
                  onPointerMove={isTop ? (e) => start.current !== null && setDx(e.clientX - start.current) : undefined}
                  onPointerUp={
                    isTop
                      ? () => {
                          start.current = null;
                          setDragging(false);
                          if (dx > 90) decide(1);
                          else if (dx < -90) decide(-1);
                          else setDx(0);
                        }
                      : undefined
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={storyPoster[p.kind]} alt="" draggable={false} />
                  {isTop && dx > 30 && <span className={`${m.stamp} ${m.yes}`}>I&apos;m in</span>}
                  {isTop && dx < -30 && <span className={`${m.stamp} ${m.no}`}>Nah</span>}
                  <div className={m.cardText}>
                    <small>{nice(p, now)} · {kindLabel(p.kind)}</small>
                    <b>{p.title}</b>
                  </div>
                </div>
              );
            })
        )}
      </div>
      {top && (
        <div className={m.choices}>
          <button type="button" className={m.nah} onClick={() => decide(-1)} aria-label={`Skip ${top.title}`}>
            Nah
          </button>
          <button type="button" className={`btn ${m.grow}`} onClick={() => decide(1)} aria-label={`Join ${top.title}`}>
            I&apos;m in
          </button>
        </div>
      )}
    </article>
  );
}

/* ---------- 3. the trip squad, with a two-truths game ---------- */

const truths = [
  { who: "kabir-anand", lines: ["I've slept in a Kasol café by accident", "I can't swim", "I've done Hampta Pass twice"], lie: 2, reveal: "Kabir has never done Hampta. Not even once. Bold of him." },
  { who: "pooja-rana", lines: ["I've eaten 40 momos in one sitting", "I'm scared of yaks", "I've never seen snow"], lie: 0, reveal: "It was 32 momos. Pooja rounds up." },
];

export function TripSquad({ now }: { now: number }) {
  const me = useDemo((d) => d.me);
  const around = useOnMyDates(now);
  const g = truths[seed(new Date(now).toDateString()) % truths.length];
  const host = viberById[g.who];
  const [guess, setGuess] = useState<number | null>(null);
  const phone = usePhone();
  const faces = around.slice(0, 6);
  // only claim what we know (ARPIT, 2026-12-22): no place, no squad; no dates, no "same dates"
  const facts = useTripFacts();
  const looking = facts.looking;
  return (
    <article className={m.tile}>
      <p className={m.label}>Your trip squad</p>
      <p className={m.big}>
        {looking
          ? "Your crew starts with one plan. Pick a place and they show up."
          : facts.hasDates
            ? `${around.length} Vibers, same dates, one group chat.`
            : `${around.length} Vibers into ${facts.where}. Add dates and you share a group chat.`}
      </p>
      <div className={m.faceRow} aria-hidden="true">
        {faces.map((x) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={x.v.id} src={x.v.photoUrl || portrait(x.v.name)} alt="" style={{ objectPosition: x.v.photoPosition }} />
        ))}
        <span>+{Math.max(0, around.length - faces.length)}</span>
      </div>
      <div className={m.game}>
        <p className={m.gameHead}>
          <b>Two truths and a lie</b>, Manali edition. {host ? firstName(host) : "A Viber"} says:
        </p>
        {g.lines.map((l, i) => (
          <button
            key={l}
            type="button"
            className={`${m.truth} ${guess !== null && i === g.lie ? m.lie : ""} ${guess === i && i !== g.lie ? m.wrong : ""}`}
            onClick={() => setGuess(i)}
            disabled={guess !== null}
          >
            {l}
          </button>
        ))}
        {guess !== null && <p className={m.reveal}>{guess === g.lie ? `Nailed it. ${g.reveal}` : `Nope. ${g.reveal}`}</p>}
      </div>
      <button
        type="button"
        className={m.again}
        onClick={() =>
          // phone preview: the trip group chat is open from the moment you set dates (ARPIT, Trip rooms plan)
          phone && me.dateFrom
            ? openGroupChat()
            : toast(me.dateFrom ? "The squad chat opens 3 days before you land." : "Add your dates first, then meet your squad.")
        }
      >
        {phone ? "Open the group chat" : "Open squad chat"}
      </button>
    </article>
  );
}

/* ---------- 4. the stamp book ---------- */

const stamps: { kind: PlanKind | "first" | "night"; name: string; how: string }[] = [
  { kind: "first", name: "First plan", how: "Join any plan." },
  { kind: "food", name: "Momo hunter", how: "Eat something with strangers." },
  { kind: "cafe", name: "Café crawler", how: "Join a café plan." },
  { kind: "hike", name: "Summit", how: "Finish a hike plan." },
  { kind: "sunset", name: "Golden hour", how: "Catch a sunset plan." },
  { kind: "jam", name: "Off-key", how: "Sing at a jam session." },
  { kind: "night", name: "Night owl", how: "A plan after 10 PM." },
  { kind: "other", name: "Wildcard", how: "Join something unexpected." },
];

export function StampBook({ now }: { now: number }) {
  const ps = usePlansState();
  const mine = useMemo(() => allPlans(ps, now).filter((p) => p.hostId !== "me" && isIn(ps, p)), [ps, now]);
  const has = (k: string) => (k === "first" ? mine.length > 0 : k === "night" ? mine.some((p) => new Date(p.startsAt).getHours() >= 22) : mine.some((p) => p.kind === k));
  const got = stamps.filter((s) => has(s.kind)).length;
  const [peek, setPeek] = useState<string | null>(null);
  return (
    <article className={m.tile}>
      <p className={m.label}>Stamp book</p>
      <p className={m.big}>
        {got} of {stamps.length} stamps. {got < 3 ? "Rookie numbers." : got < 6 ? "Getting dangerous." : "Legend behaviour."}
      </p>
      <ul className={m.stamps}>
        {stamps.map((s, i) => {
          const on = has(s.kind);
          return (
            <li key={s.kind}>
              <button
                type="button"
                className={`${m.stampBtn} ${on ? m.got : ""}`}
                style={{ rotate: `${((seed(s.kind) % 15) - 7) * (on ? 1 : 0)}deg` }}
                onClick={() => setPeek(peek === s.kind ? null : s.kind)}
                aria-label={`${s.name}: ${on ? "collected" : s.how}`}
              >
                <span>{on ? s.name : "?"}</span>
                <small>{on ? "Manali" : `No. ${i + 1}`}</small>
              </button>
            </li>
          );
        })}
      </ul>
      <p className={m.note} aria-live="polite">
        {peek ? `${stamps.find((s) => s.kind === peek)!.name}: ${stamps.find((s) => s.kind === peek)!.how}` : "Tap a stamp to see how to earn it."}
      </p>
    </article>
  );
}

/* ---------- 5. the polaroid wall after a plan ---------- */

export function PolaroidWall({ now }: { now: number }) {
  const ps = usePlansState();
  // place-first demo: someone with no place sees the club's last wall, a little FOMO
  const looking = useTripFacts().looking;
  const last = useMemo(
    () =>
      allPlans(ps, now)
        .filter((p) => (looking || isIn(ps, p)) && planStatus(p, now) === "ended")
        .sort((a, b) => b.startsAt - a.startsAt)[0],
    [ps, now, looking],
  );
  const [mineUrl, setMine] = useState<string | null>(null);
  useEffect(() => () => void (mineUrl && URL.revokeObjectURL(mineUrl)), [mineUrl]);
  if (!last) return null;
  const people = [last.hostId, ...last.goingIds];
  const lines = chatFor(ps, last.id).filter((x) => x.from !== "me");
  const shots = people.map((id, i) => ({ id, text: lines[i]?.text ?? "Ten out of ten. Would plan again.", src: Object.values(storyPoster)[(seed(id) + i) % 6] }));
  return (
    <section className={m.wall} aria-labelledby="wall-title">
      <div className={m.wallHead}>
        <h3 id="wall-title" className={m.wallTitle}>
          {looking ? `You missed this one: ${last.title}` : `The polaroid wall: ${last.title}`}
        </h3>
        {!looking && <label className={m.addPhoto}>
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setMine(URL.createObjectURL(f));
          }} />
          {mineUrl ? "Change your shot" : "Add your shot"}
        </label>}
      </div>
      <ul className={m.polaroids} tabIndex={0} aria-label="Photos from the plan">
        {mineUrl && (
          <li className={m.polaroid} style={{ rotate: "-2deg" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mineUrl} alt="Your photo from the plan" />
            <span>You · main character energy</span>
          </li>
        )}
        {shots.map((x, i) => {
          const v = viberById[x.id];
          return (
            <li key={x.id} className={m.polaroid} style={{ rotate: `${i % 2 ? 3 : -3}deg` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.src} alt="" />
              <span>
                {v ? firstName(v) : "A Viber"} · {x.text}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- 6. your Manali, Wrapped ---------- */

export function WrappedBanner({ now }: { now: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={m.wrapped} onClick={() => setOpen(true)}>
        <span>
          <b>Your Manali, Wrapped</b>
          <small>Unlocks on your last day. Here&apos;s a sneak peek.</small>
        </span>
        <span className={m.wrappedGo} aria-hidden="true">
          ▶
        </span>
      </button>
      {open && createPortal(<Wrapped now={now} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

const persona: Record<string, string> = {
  food: "The Momo Diplomat",
  cafe: "The Café Philosopher",
  hike: "The Summit Goblin",
  sunset: "The Sunset Chaser",
  jam: "The Off-Key Legend",
  other: "The Wildcard",
};

function Wrapped({ now, onClose }: { now: number; onClose: () => void }) {
  const ps = usePlansState();
  const me = useDemo((d) => d.me);
  const mine = allPlans(ps, now).filter((p) => isIn(ps, p));
  const met = new Set(mine.flatMap((p) => [p.hostId, ...p.goingIds]).filter((x) => x !== "me"));
  const kinds = mine.reduce<Record<string, number>>((a, p) => ((a[p.kind] = (a[p.kind] ?? 0) + 1), a), {});
  const top = Object.entries(kinds).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "other";
  const vibe = me.interests[0] ? hashtag(interestById[me.interests[0]]?.label ?? me.interests[0]) : "#Vibes";
  const slides = [
    { big: `${mine.length}`, line: mine.length === 1 ? "plan. Quality over quantity." : "plans. Your calendar has never been this social." },
    { big: `${met.size}`, line: "strangers who aren't strangers anymore." },
    { big: vibe, line: "was your vibe. Loudly." },
    { big: persona[top], line: "That's you. We checked." },
    { big: "Same time next year?", line: "Share your Wrapped and make your friends jealous." },
  ];
  const [i, setI] = useState(0);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setI((x) => Math.min(slides.length - 1, x + 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose, slides.length]);
  const share = async () => {
    const text = `My Manali, Wrapped: ${mine.length} plans, ${met.size} new people, ${vibe}. I'm ${persona[top]}. Vibers Club`;
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied. Go flex.");
    } catch {
      toast(text);
    }
  };
  const s = slides[i];
  return (
    <div className={`${m.scrim} ${m.wrapScrim}`} role="dialog" aria-modal="true" aria-label="Your Manali, Wrapped">
      <div className={m.wrapCard} data-n={i}>
        <div className={m.wrapBars} aria-hidden="true">
          {slides.map((_, n) => (
            <i key={n} className={n <= i ? m.on : ""} />
          ))}
        </div>
        <button ref={close} type="button" className={m.x} onClick={onClose} aria-label="Close">
          ×
        </button>
        <div className={m.wrapBody} key={i}>
          <p className={m.wrapBig}>{s.big}</p>
          <p className={m.wrapLine}>{s.line}</p>
        </div>
        <div className={m.wrapNav}>
          {i < slides.length - 1 ? (
            <button type="button" className={`btn ${m.wide}`} onClick={() => setI(i + 1)}>
              Next
            </button>
          ) : (
            <button type="button" className={`btn ${m.wide}`} onClick={share}>
              Share my Wrapped
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- 7. the club map tonight ---------- */

const spots: { id: AreaId; q: number; r: number }[] = [
  { id: "solang", q: 0, r: -2 },
  { id: "old_manali", q: 0, r: 0 },
  { id: "vashisht", q: 1, r: -1 },
  { id: "mall_road", q: 0, r: 1 },
  { id: "aleo_prini", q: -1, r: 1 },
  { id: "jagatsukh", q: 1, r: 1 },
  { id: "naggar", q: 0, r: 3 },
  { id: "kullu_valley", q: -1, r: 4 },
];

export function ClubMap({ now }: { now: number }) {
  const plans = useOpenPlans(now, 24);
  const [at, setAt] = useState<AreaId | null>(null);
  const by = useMemo(() => {
    const a: Partial<Record<AreaId, Plan[]>> = {};
    plans.forEach((p) => (a[p.area] = [...(a[p.area] ?? []), p]));
    return a;
  }, [plans]);
  const hottest = (Object.entries(by) as [AreaId, Plan[]][]).sort((a, b) => b[1].length - a[1].length)[0];
  const R = 26;
  const pos = (q: number, r: number) => ({ x: 120 + R * Math.sqrt(3) * (q + r / 2), y: 106 + R * 1.5 * r });
  const hex = (x: number, y: number) =>
    Array.from({ length: 6 }, (_, k) => {
      const a = (Math.PI / 180) * (60 * k - 30);
      return `${x + (R - 2) * Math.cos(a)},${y + (R - 2) * Math.sin(a)}`;
    }).join(" ");
  const sel = at ?? hottest?.[0] ?? null;
  return (
    <article className={m.tile}>
      <p className={m.label}>Club map tonight</p>
      <p className={m.big}>{hottest ? `${areas[hottest[0]].label} is buzzing.` : "Quiet night. Suspiciously quiet."}</p>
      <svg viewBox="0 0 240 300" className={m.map} role="img" aria-label="Areas with plans tonight">
        {spots.map((s) => {
          const { x, y } = pos(s.q, s.r);
          const n = by[s.id]?.length ?? 0;
          return (
            <g key={s.id} onClick={() => setAt(s.id)} className={m.hex} data-on={n > 0 || undefined} data-sel={sel === s.id || undefined}>
              <polygon points={hex(x, y)} />
              {n > 0 && <circle cx={x} cy={y} r={6 + n * 2} className={m.pulse} />}
              <text x={x} y={y + 4} textAnchor="middle">
                {n || ""}
              </text>
            </g>
          );
        })}
      </svg>
      <div className={m.areaRow}>
        {spots.map((s) => (
          <button key={s.id} type="button" className={`${m.areaChip} ${sel === s.id ? m.areaOn : ""}`} onClick={() => setAt(s.id)} aria-pressed={sel === s.id}>
            {areas[s.id].label} {by[s.id]?.length ? `· ${by[s.id]!.length}` : ""}
          </button>
        ))}
      </div>
      {sel && (
        <p className={m.note}>
          {by[sel]?.length ? (
            <>
              {by[sel]!.map((p) => p.title).join(", ")}.{" "}
              <button type="button" className={m.inline} onClick={() => openTab("plans")}>
                See plans
              </button>
            </>
          ) : (
            `Nothing in ${areas[sel].label} tonight. Be the first.`
          )}
        </p>
      )}
      <p className={m.fine}>Areas only. Nobody&apos;s exact spot, ever.</p>
    </article>
  );
}

/* ---------- 8. the texts the club would send ---------- */

export function ClubTexts({ now }: { now: number }) {
  const around = useOnMyDates(now);
  const plans = useOpenPlans(now, 12);
  const facts = useTripFacts();
  const someone = around[seed(new Date(now).toDateString()) % Math.max(1, around.length)]?.v;
  const texts = [
    facts.hasDates && facts.place
      ? `${Math.min(3, around.length)} Vibers just landed on your dates. Just saying.`
      : `${Math.min(3, around.length)} Vibers just landed ${facts.place ? `in ${facts.where}` : "in the club"}. Just saying.`,
    plans[0] ? `${plans[0].title} has 1 spot left. It has your name on it. Metaphorically.` : "Nothing on tonight. Want to host? We'll bring the people.",
    someone ? `${firstName(someone)} said hi back. Don't overthink the reply.` : "Someone said hi back. Don't overthink the reply.",
    "You haven't opened the club today. The momos noticed.",
  ];
  const [run, setRun] = useState(0);
  const d = new Date(now);
  return (
    <article className={`${m.tile} ${m.phone}`}>
      <p className={m.label}>Texts with personality</p>
      <div className={m.lock}>
        <p className={m.clock}>{d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/ [AP]M/, "")}</p>
        <ul className={m.notes} key={run}>
          {texts.map((t, i) => (
            <li key={t} style={{ animationDelay: `${0.25 + i * 0.7}s` }}>
              <b>Vibers Club</b>
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </div>
      <button type="button" className={m.again} onClick={() => setRun((n) => n + 1)}>
        Replay
      </button>
    </article>
  );
}

/** the people in a plan, for a small face row */
export function Faces({ ids }: { ids: string[] }) {
  return (
    <span className={m.faces}>
      {ids.slice(0, 4).map((id) => (
        <Avatar key={id} name={viberById[id]?.name ?? "Viber"} src={viberById[id]?.photoUrl} size={24} />
      ))}
    </span>
  );
}
