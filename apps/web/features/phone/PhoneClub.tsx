"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  byId,
  initials,
  plans,
  replyIdeas,
  vibers,
  week,
  type Plan,
  type Viber,
} from "./data";
import s from "./phone.module.css";
import { trip, useTrip } from "./trip";
import { useDemo } from "@/lib/demo/store";

/**
 * The phone templates (ARPIT, 2026-12-20): professional, and still the trip. They sit at the top of
 * Your vibe on /preview/phone, above every feature of the club. Phone first; on a laptop the same
 * pieces sit side by side. Colours come from the club's theme, so
 * Mela by day and Mela Nights after 6 PM follow the theme button, and the words change with them.
 */

// is the night palette on? (the theme button sets html[data-palette])
const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-palette"],
  });
  return () => mo.disconnect();
};
const useNight = () =>
  useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.palette === "melanight",
    () => false,
  );

const bg = (url: string): CSSProperties => ({ backgroundImage: `url(${url})` });

function Face({ v, size }: { v: Viber; size?: "lg" | "xl" }) {
  return (
    <span
      className={`${s.av} ${size ? s[size] : ""}`}
      data-tint={v.tint}
      aria-hidden="true"
    >
      {initials(v.name)}
    </span>
  );
}

function Faces({ ids, more }: { ids: string[]; more?: number }) {
  return (
    <span className={s.faces}>
      {ids.map((id) => (
        <Face key={id} v={byId(id)} />
      ))}
      {more ? (
        <span className={s.av} data-tint="c" aria-hidden="true">
          +{more}
        </span>
      ) : null}
    </span>
  );
}

export function PhoneTop({ pass = true }: { pass?: boolean }) {
  const night = useNight();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [viber, setViber] = useState<Viber | null>(null);
  const [joined, setJoined] = useState<string[]>([]);

  // pages stay mounted after you leave them, so sheets close when this page hides
  useEffect(
    () => () => {
      setPlan(null);
      setViber(null);
    },
    [],
  );

  return (
    <div className={s.page}>
      <TripStrip />
      <div className={s.grid}>
        <div className={s.main}>
          {/* your trip as a boarding pass (Today in the club has its own, so it can stay out) */}
          {pass && (
            <section id="ph-today" className={s.pass} aria-label="Your trip">
              <div>
                <p className={s.k}>
                  {night ? "Tonight in Arambol" : "Your trip"}
                </p>
                <p className={s.passTitle}>
                  {night ? "3 plans, 1 bonfire" : "Arambol, Goa"}
                </p>
                <p className={s.passSub}>
                  {night
                    ? "The beach gets louder after 9."
                    : "12 to 16 Jan, solo for now"}
                </p>
              </div>
              <div className={s.stub}>
                <b>{night ? 11 : 14}</b>
                <span>
                  {night ? "Vibers out tonight" : "Vibers on your dates"}
                </span>
              </div>
            </section>
          )}

          {/* plans as posters */}
          <section id="ph-plans" aria-labelledby="ph-plans-h">
            <div className={s.head}>
              <h2 id="ph-plans-h">
                {night ? "Starting soon" : "Plans you could crash"}
              </h2>
            </div>
            <div className={s.rail}>
              {plans.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={s.poster}
                  style={bg(p.pic)}
                  onClick={() => setPlan(p)}
                >
                  <span className={s.when}>{night ? p.whenNight : p.when}</span>
                  <span className={s.posterTitle}>{p.title}</span>
                  <span className={s.posterFoot}>
                    <Faces ids={p.going.slice(0, 3)} />
                    <span>
                      {p.going.length + 1 + (joined.includes(p.id) ? 1 : 0)}{" "}
                      going
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* who is in town, one gesture */}
          <WhoIsIn onOpen={setViber} />
        </div>

        <aside className={s.side}>
          <section className={s.nudge} aria-label="Landing the same week">
            <Faces ids={["tara", "rohan", "jas", "nikhil"]} more={10} />
            <p>
              {night
                ? "Tara checked in at the bonfire. Want her to save you a spot?"
                : "Tara is on the 7 AM bus from Thivim too. Small world, big cab."}
            </p>
            <button
              type="button"
              className={s.btn2}
              onClick={() =>
                night ? setPlan(plans[0]) : setViber(byId("tara"))
              }
            >
              {night ? "Save me a spot" : "Say hi to Tara"}
            </button>
          </section>
          <Chat onOpen={() => setViber(byId("tara"))} />
        </aside>
      </div>

      {plan && (
        <PlanSheet
          plan={plan}
          joined={joined.includes(plan.id)}
          onJoin={(on) =>
            setJoined((j) =>
              on ? [...j, plan.id] : j.filter((x) => x !== plan.id),
            )
          }
          onHost={() => {
            setPlan(null);
            setViber(byId(plan.host));
          }}
          onClose={() => setPlan(null)}
        />
      )}
      {viber && <ProfileSheet v={viber} onClose={() => setViber(null)} />}
    </div>
  );
}

/** drag along the week and watch the crowd change (after Moonlitt's drag-through-time) */
function WhoIsIn({ onOpen }: { onOpen: (v: Viber) => void }) {
  const [day, setDay] = useState(1);
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const max = Math.max(...week.map((d) => d.n));
  const at = (x: number) => {
    const r = ref.current!.getBoundingClientRect();
    return Math.max(
      0,
      Math.min(
        week.length - 1,
        Math.floor(((x - r.left) / r.width) * week.length),
      ),
    );
  };
  const down = (e: ReactPointerEvent) => {
    drag.current = true;
    ref.current?.setPointerCapture(e.pointerId);
    setDay(at(e.clientX));
  };
  const list = Array.from(
    { length: 4 },
    (_, j) => vibers[(j + day * 2) % vibers.length],
  );
  return (
    <section id="ph-vibers" aria-labelledby="ph-who-h">
      <div className={s.head}>
        <h2 id="ph-who-h">Who&apos;s in town</h2>
        <span className={s.big} aria-live="polite">
          {week[day].n}
        </span>
      </div>
      <div
        ref={ref}
        className={s.scrub}
        role="group"
        aria-label="Pick a day of your trip"
        onPointerDown={down}
        onPointerMove={(e) => drag.current && setDay(at(e.clientX))}
        onPointerUp={() => (drag.current = false)}
        onPointerCancel={() => (drag.current = false)}
      >
        {week.map((d, i) => (
          <button
            key={d.day}
            type="button"
            aria-pressed={i === day}
            aria-label={`${d.day}, ${d.n} Vibers`}
            onClick={() => setDay(i)}
            onKeyDown={(e) => {
              const n =
                e.key === "ArrowRight"
                  ? i + 1
                  : e.key === "ArrowLeft"
                    ? i - 1
                    : -1;
              if (n >= 0 && n < week.length) {
                setDay(n);
                (
                  e.currentTarget.parentElement?.children[n] as
                    | HTMLElement
                    | undefined
                )?.focus();
              }
            }}
          >
            <span className={s.n}>{d.n}</span>
            <span
              className={s.barFill}
              style={{ height: `${Math.round((d.n / max) * 84)}px` }}
            />
            <span className={s.d}>{d.day}</span>
          </button>
        ))}
      </div>
      <p className={s.hint}>Drag across your dates</p>
      <ul className={s.who} key={day}>
        {list.map((v, j) => (
          <li key={v.id} style={{ animationDelay: `${j * 50}ms` }}>
            <button type="button" onClick={() => onOpen(v)}>
              <Face v={v} />
              <span>
                <b>{v.name}</b>
                <small>
                  From {v.from}, {v.likes[0].toLowerCase()}
                </small>
              </span>
              <span className={s.tag}>Say hi</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** a chat that starts with a small shared job, so nobody has to open with "hey" */
function Chat({ onOpen }: { onOpen: () => void }) {
  const [inCab, setInCab] = useState(false);
  const [sent, setSent] = useState<string[]>([]);
  const ideas = replyIdeas.filter((x) => !sent.includes(x));
  return (
    <section id="ph-chats" className={s.chat} aria-label="Chat with Tara">
      <button type="button" className={s.chatHead} onClick={onOpen}>
        <Face v={byId("tara")} />
        <span>
          <b>Tara</b>
          <small>Lands with you on the 12th</small>
        </span>
      </button>
      <div className={s.task}>
        <div className={s.row}>
          <b>Split the cab from Thivim</b>
          <span className={s.k}>
            {inCab ? "3 of 3 in. Sorted." : "2 of 3 in"}
          </span>
        </div>
        <div className={s.meter}>
          <i style={{ width: inCab ? "100%" : "66%" }} />
        </div>
        <div className={s.row}>
          <span className={s.k}>About ₹400 each</span>
          <button
            type="button"
            className={s.btn2}
            aria-pressed={inCab}
            onClick={() => setInCab(!inCab)}
          >
            {inCab ? "You're in" : "Count me in"}
          </button>
        </div>
      </div>
      <div className={s.msgs}>
        <p className={s.them}>
          Train gets in at 7. Coffee first or straight to the beach?
        </p>
        <p className={s.mine}>Coffee. I&apos;m not a person before coffee.</p>
        <p className={s.them}>Respect. Rohan&apos;s in for the cab too.</p>
        {sent.map((m) => (
          <p key={m} className={s.mine}>
            {m}
          </p>
        ))}
      </div>
      {ideas.length > 0 && (
        <div className={s.ideas} aria-label="Reply ideas">
          {ideas.map((x) => (
            <button
              key={x}
              type="button"
              onClick={() => setSent((v) => [...v, x])}
            >
              {x}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

/** a sheet from the bottom on a phone, a panel at the side on a laptop */
function Sheet({
  label,
  onClose,
  children,
  flush,
}: {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
  flush?: boolean;
}) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", key);
    document.documentElement.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
      back?.focus();
    };
  }, [onClose]);
  return (
    <div
      className={s.scrim}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={`${s.sheet} ${flush ? s.flush : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
      >
        <button ref={close} type="button" className={s.close} onClick={onClose}>
          Close
        </button>
        {children}
      </div>
    </div>
  );
}

/** every plan as a poster, and joining as a small ceremony: hold, it fills, a buzz, a ticket */
function PlanSheet({
  plan,
  joined,
  onJoin,
  onHost,
  onClose,
}: {
  plan: Plan;
  joined: boolean;
  onJoin: (on: boolean) => void;
  onHost: () => void;
  onClose: () => void;
}) {
  const host = byId(plan.host);
  return (
    <Sheet label={plan.title} onClose={onClose} flush>
      <div className={s.cover} style={bg(plan.pic)}>
        <span className={s.tagGold}>Quick plan</span>
        <h2 className={s.coverTitle}>{plan.title}</h2>
      </div>
      <div className={s.sheetBody}>
        <dl className={s.facts}>
          <div>
            <dt>When</dt>
            <dd>{plan.when}</dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>{plan.where}</dd>
          </div>
        </dl>
        <button type="button" className={s.host} onClick={onHost}>
          <Face v={host} size="lg" />
          <span>
            <b>{host.name} hosts</b>
            <small>
              {plan.approves ? "Approves who joins" : "Open to anyone"}
            </small>
          </span>
          <span className={s.tag}>ID checked</span>
        </button>
        <p className={s.bring}>
          <b>Bring</b> {plan.bring}
        </p>
        <div className={s.row}>
          <Faces ids={plan.going} />
          <span className={s.k}>
            {plan.going.length + 1 + (joined ? 1 : 0)} going,{" "}
            {plan.spots - (joined ? 1 : 0)}{" "}
            {plan.spots - (joined ? 1 : 0) === 1 ? "spot" : "spots"} left
          </span>
        </div>
        <HoldToJoin key={plan.id} plan={plan} joined={joined} onJoin={onJoin} />
      </div>
    </Sheet>
  );
}

function HoldToJoin({
  plan,
  joined,
  onJoin,
}: {
  plan: Plan;
  joined: boolean;
  onJoin: (on: boolean) => void;
}) {
  const [p, setP] = useState(joined ? 1 : 0);
  const raf = useRef(0);
  const t0 = useRef(0);
  const host = byId(plan.host);
  const DUR = 900;
  const verb = plan.approves ? "Hold to ask" : "Hold to join";

  const skipClick = useRef(false);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const start = () => {
    if (joined) return;
    t0.current = performance.now();
    const step = (t: number) => {
      const v = Math.min(1, (t - t0.current) / DUR);
      setP(v);
      if (v < 1) raf.current = requestAnimationFrame(step);
      else {
        try {
          navigator.vibrate?.([18, 40, 28]);
        } catch {}
        skipClick.current = true;
        onJoin(true);
      }
    };
    raf.current = requestAnimationFrame(step);
  };
  const stop = () => {
    if (joined) return;
    cancelAnimationFrame(raf.current);
    setP(0);
  };
  const label = joined ? "Done. Tap to undo" : verb;

  return (
    <>
      <button
        type="button"
        className={`${s.hold} ${p > 0 && !joined ? s.press : ""}`}
        style={{ "--p": joined ? 1 : p } as CSSProperties}
        onPointerDown={start}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            if (!joined) start();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") {
            skipClick.current = false;
            stop();
          }
        }}
        onClick={() => {
          if (skipClick.current) skipClick.current = false;
          else if (joined) {
            setP(0);
            onJoin(false);
          }
        }}
        aria-label={
          joined
            ? "Joined. Press to undo"
            : `${verb}: keep pressing until it fills`
        }
      >
        <span className={s.holdBase}>{label}</span>
        <span className={s.holdFill} aria-hidden="true">
          {label}
        </span>
      </button>
      {joined && (
        <div className={s.ticket} role="status">
          <div>
            <b>{plan.approves ? "Asked." : "You're in."}</b>
            <small>
              {plan.approves
                ? `${host.name} will say yes or let it be.`
                : `${host.name} has been told.`}
            </small>
          </div>
          <div className={s.tear} />
          <div className={s.row}>
            <span className={s.k}>Seat</span>
            <b>
              {plan.going.length + 2} of {plan.going.length + 1 + plan.spots}
            </b>
            <span className={s.k}>Host</span>
            <b>{host.name}</b>
          </div>
        </div>
      )}
    </>
  );
}

/** no bio wall: a one-liner, a trust stamp, and every trip as a die-cut sticker */
function ProfileSheet({ v, onClose }: { v: Viber; onClose: () => void }) {
  const mine = v.id === "me";
  return (
    <Sheet label={`${v.name}'s profile`} onClose={onClose} flush>
      <div className={s.profCover} style={bg(v.cover)} />
      <div className={s.sheetBody}>
        <div className={s.prof}>
          <Face v={v} size="xl" />
          <h2 className={s.profName}>
            {v.name}, {v.age}
          </h2>
          <p>
            {v.line} From {v.from}.
          </p>
          <div className={s.tags}>
            {v.likes.map((l) => (
              <span key={l} className={s.tag}>
                {l}
              </span>
            ))}
          </div>
        </div>
        <div className={s.stamp}>
          <span className={s.seal} aria-hidden="true">
            Trust
            <br />
            cert
          </span>
          <b>ID and age checked</b>
          <span>
            {v.hosted
              ? `Hosted ${v.hosted} plans, all went fine`
              : mine
                ? "Host a plan to fill this line"
                : "Hasn't hosted yet"}
          </span>
          <span>Vouched for by {v.vouched} Vibers</span>
        </div>
        <div className={s.head}>
          <h3>Trip stickers</h3>
          <span className={s.k}>
            {v.trips.length} {v.trips.length === 1 ? "trip" : "trips"}
          </span>
        </div>
        <ul className={s.stickers}>
          {v.trips.map((t) => (
            <li key={t.place} style={bg(t.pic)}>
              <span>{t.place}</span>
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}

/** your trip, always at the top, one tap to change it */
function TripStrip() {
  const t = useTrip();
  const me = useDemo((x) => x.me);
  if (!t) return null;
  const short = (d: string) =>
    new Date(`${d}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const set = !!t.place && !!me.dateFrom;
  return (
    <div className={s.trip}>
      <span>
        <small>Your trip</small>
        <b>{set ? `${t.place}, ${short(me.dateFrom)} to ${short(me.dateTo || me.dateFrom)}` : "Not picked yet"}</b>
      </span>
      <button type="button" className={s.btn2} onClick={() => trip.change()}>
        {set ? "Change" : "Pick where and when"}
      </button>
    </div>
  );
}
