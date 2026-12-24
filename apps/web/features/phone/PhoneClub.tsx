"use client";

import { PARKED, useNextDemo, useStep } from "@/features/daily/NextDemo";
import { planActions, startOf } from "@/lib/demo/plans";
import { ChatDoor, openGroupChat, sayInGroupChat, takeGroupMessages } from "./chatDoor";
import { Block } from "@/features/bar/block";
import Link from "next/link";
import {
  useContext,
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
  vibers,
  week,
  type Plan,
  type Viber,
} from "./data";
import s from "./phone.module.css";
import { trip as tripStore, useTrip } from "./trip";
import { AskCard, MakeCard, PollCard, type Ask, type Card, type Poll } from "./GroupCards";
import { toast } from "@/components/ui";
import { parseDay } from "@/lib/demo/dates";
import { actions, useDemo } from "@/lib/demo/store";
import { usePlaceFirst } from "@/features/placefirst/PlaceFirst";
import { PlaceChat, planDay } from "@/features/placefirst/PlaceCards";
import pfs from "@/features/placefirst/placefirst.module.css";
import { isBeach, useTripFacts } from "@/features/placefirst/facts";
import { ClubAround, LockedChat, around, planArea, planTown } from "@/features/placefirst/Looking";
import { awayNote, minutesBetween } from "@/features/placefirst/areas";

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
  // place-first demo (ARPIT, 2026-12-22): the place you picked, dates only once they exist
  const pf = usePlaceFirst();
  const me = useDemo((d) => d.me);
  // only claim what we know (ARPIT, 2026-12-22, "no conflicts"): no place, a place, a place and dates
  const facts = useTripFacts();
  const pfWhere = facts.where;
  const looking = facts.looking;
  const more = useStep(9);
  const pfSub = facts.hasDates
    ? `${new Date(`${me.dateFrom}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} to ${new Date(`${me.dateTo || me.dateFrom}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, solo for now`
    : pf?.mood === "here"
      ? "Here now. Dates whenever."
      : pf?.mood === "dreaming"
        ? "Just dreaming. Following it."
        : "No dates yet. No pressure.";
  // the place's own plans first; the others say where they are
  // then, with an area of Manali picked, the nearest first (2026-12-24)
  const shown = [...plans].sort(
    (a, b) =>
      Number(planTown[b.id] === facts.place) - Number(planTown[a.id] === facts.place) ||
      minutesBetween(facts.area, planArea[a.id]) - minutesBetween(facts.area, planArea[b.id]),
  );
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
      <div className={s.grid}>
        <div className={s.main}>
          {/* your trip as a boarding pass (Today in the club has its own, so it can stay out) */}
          {pass && (
            <Block id="trip">
            <section id="ph-today" className={s.pass} aria-label="Your trip">
              <div>
                <p className={s.k}>
                  {night ? (looking ? "Tonight in the club" : `Tonight in ${pfWhere}`) : "Your trip"}
                </p>
                <p className={s.passTitle}>
                  {night ? "3 plans, 1 bonfire" : looking ? "Nowhere yet" : facts.place}
                </p>
                <p className={s.passSub}>
                  {night
                    ? looking
                      ? "Somewhere is always louder after 9."
                      : isBeach(facts.place)
                        ? "The beach gets louder after 9."
                        : "Louder after 9. Bring a jacket."
                    : looking
                      ? "Just looking. Fair."
                      : pfSub}
                </p>
                {looking && !night && (
                  <button type="button" className={`btn ${pfs.passPick}`} onClick={() => tripStore.change()}>
                    Pick a place, get your pass
                  </button>
                )}
              </div>
              <div className={s.stub}>
                <b>{looking ? around.reduce((n, a) => n + a.n, 0) : night ? 11 : 14}</b>
                <span>
                  {looking ? "Vibers out this week" : night ? "Vibers out tonight" : !facts.hasDates ? `Vibers into ${pfWhere}` : "Vibers on your dates"}
                </span>
              </div>
            </section>
            </Block>
          )}

          {/* plans as posters */}
          <Block id="crash">
          <section id="ph-plans" aria-labelledby="ph-plans-h">
            <div className={s.head}>
              <h2 id="ph-plans-h">
                {looking ? "Plans around the club" : night ? "Starting soon" : "Plans you could crash"}
              </h2>
            </div>
            <div className={s.rail}>
              {shown.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={s.poster}
                  style={bg(p.pic)}
                  onClick={() => setPlan(p)}
                >
                  <span className={s.when}>
                    {night ? p.whenNight : p.when}
                    {/* the town only when it isn't yours (Manali is the club's one place for now) */}
                    {planTown[p.id] && planTown[p.id] !== (facts.place || "Manali") ? ` · ${planTown[p.id].split(",")[0]}` : ""}
                  </span>
                  <span className={s.posterTitle}>{p.title}</span>
                  <span className={s.posterFoot}>
                    <Faces ids={p.going.slice(0, 3)} />
                    <span>
                      {p.going.length + 1 + (joined.includes(p.id) ? 1 : 0)}{" "}
                      going
                      {/* a little FOMO for lookers: nearly full plans say so */}
                      {looking && p.spots <= 2 && !joined.includes(p.id) ? ` · ${p.spots} spots left` : ""}
                    </span>
                  </span>
                </button>
              ))}
            </div>
            {/* step 9 (demo): the posters lead on to the rest, so the part doesn't stop dead */}
            {more && <CrashMore plans={shown} joined={joined} night={night} onOpen={setPlan} />}
            {more && (
              <button type="button" className={`btn-ghost ${s.morePlans}`} onClick={() => dispatchEvent(new CustomEvent("vc:open-tab", { detail: "plans" }))}>
                {looking ? "Every plan in the club" : `Every plan in ${pfWhere}`} <span className="arrow" aria-hidden="true">→</span>
              </button>
            )}
          </section>

          </Block>
          {/* who is in town, one gesture */}
          <Block id="who">
            {looking ? <ClubAround faces={(ids) => <Faces ids={ids} />} /> : <WhoIsIn onOpen={setViber} />}
          </Block>
        </div>

        <aside className={s.side}>
          {/* the trip's group chat replaces the one-to-one nudge (ARPIT, 2026-12-20, Trip rooms plan) */}
          <Block id="chat">
            <TripChat onOpen={setViber} />
          </Block>
        </aside>
      </div>

      {plan && (
        <PlanSheet
          plan={plan}
          joined={joined.includes(plan.id)}
          onJoin={(on) => {
            // joining sets the trip's dates in the place-first demo, when there are none yet
            if (on && pf) pf.fillFrom(planDay(plan.when), plan.title, planTown[plan.id]);
            const note = on ? awayNote(facts.area, { area: planArea[plan.id] ?? "", title: plan.title }) : "";
            if (note) toast(note);
            setJoined((j) =>
              on ? [...j, plan.id] : j.filter((x) => x !== plan.id),
            );
          }}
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

/**
 * Step 9 (ARPIT, 2026-12-24, "fill Plans you could crash on phone"): under the posters, the plans about to fill
 * with their seats as dots, who you'd meet across them, and a way to start your own when nothing fits.
 */
function CrashMore({ plans: list, joined, night, onOpen }: { plans: Plan[]; joined: string[]; night: boolean; onOpen: (p: Plan) => void }) {
  const left = (p: Plan) => Math.max(0, p.spots - (joined.includes(p.id) ? 1 : 0));
  const filling = [...list].filter((p) => left(p) > 0).sort((a, b) => left(a) - left(b)).slice(0, 3);
  const people = [...new Set(list.flatMap((p) => [p.host, ...p.going]))];
  const startOne = () => {
    dispatchEvent(new CustomEvent("vc:open-tab", { detail: "plans" }));
    setTimeout(() => dispatchEvent(new Event("vc:new-plan")), 120);
  };
  return (
    <>
      <div className={s.fill}>
        <h3 className={s.fillHead}>Filling up</h3>
        <ul>
          {filling.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => onOpen(p)}>
                <span className={s.fillPic} style={bg(p.pic)} aria-hidden="true" />
                <span className={s.fillText}>
                  <small>{night ? p.whenNight : p.when}</small>
                  <b>{p.title}</b>
                  <span className={s.seats} aria-label={`${left(p)} of ${p.spots + p.going.length + 1} seats left`}>
                    {Array.from({ length: p.going.length + 1 + p.spots }, (_, i) => (
                      <i key={i} data-free={i >= p.going.length + 1 + (p.spots - left(p)) || undefined} />
                    ))}
                    <em>{left(p) === 1 ? "1 seat left" : `${left(p)} seats left`}</em>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.fillCrowd}>
        <Faces ids={people.slice(0, 5)} more={people.length > 5 ? people.length - 5 : undefined} />
        <p>
          <b>{people.length} Vibers</b> are in these plans. Most still have room for one more.
        </p>
      </div>
      <div className={s.fillHost}>
        <div>
          <b>Nothing fits?</b>
          <span>Start your own. The club will turn up.</span>
        </div>
        <button type="button" className="btn" onClick={startOne}>
          Start a plan
        </button>
      </div>
    </>
  );
}

/** drag along the week and watch the crowd change (after Moonlitt's drag-through-time) */
function WhoIsIn({ onOpen }: { onOpen: (v: Viber) => void }) {
  const pf = usePlaceFirst();
  const facts = useTripFacts();
  // a place but no dates: never "your dates" (ARPIT, 2026-12-22)
  const loose = !!facts.place && !facts.hasDates;
  const pfWhere = facts.where;
  const addDates = () => (pf ? pf.askDates("bar") : tripStore.change());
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
        <h2 id="ph-who-h">
          {loose ? (pf?.mood === "here" ? `Who's in ${pfWhere} now` : `Who's into ${pfWhere}`) : "Who's in town"}
        </h2>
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
      {loose ? (
        <p className={s.hint}>
          Drag across the week.{" "}
          <button type="button" className={s.hintLink} onClick={addDates}>
            Add your dates
          </button>{" "}
          to see who overlaps.
        </p>
      ) : (
        <p className={s.hint}>Drag across your dates</p>
      )}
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

const short = (d: Date) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const sampleCards: Card[] = [
  { kind: "ask", id: "cab", by: "rohan", title: "Split the cab from the bus stand", need: 4, when: "06:30", cost: 1200, joined: 3, mine: false },
  { kind: "poll", id: "sunset", by: "jas", q: "Sunset tonight: the cliff or the river?", options: ["The cliff", "The river", "Both, obviously"], votes: [6, 3, 2], my: null },
];
const groupLines = [
  { from: "rohan", text: "Landed. Warmer than the weather app promised." },
  { from: "jas", text: "Anyone know a café that opens before 9?" },
  { from: "tara", text: "The blue one behind the bakery. Skip the coffee, get the chai." },
  { from: "nikhil", text: "Sunset at the cliff today, 5:30. Bring a jacket." },
];

/**
 * The trip's group chat (ARPIT, 2026-12-20, Trip rooms plan): everyone on your dates for your place,
 * in the same layout the one-to-one nudge and chat had. You join when you set your trip and leave
 * after your last day; you read the last 7 days from before you joined; everyone shows in People
 * (no quiet mode); you can leave or move to another group any time. Groups are never numbered.
 * Sample data until the API makes groups, seats and messages real.
 */
function TripChat({ onOpen }: { onOpen: (v: Viber) => void }) {
  const facts = useTripFacts();
  // the group is everyone on your dates in your place, so it needs both (ARPIT, 2026-12-22)
  if (facts.looking) return <LockedChat />;
  if (facts.place && !facts.hasDates) return <PlaceChat />;
  return <GroupDoorOr onOpen={onOpen} />;
}

/** on a phone's Home tabs, a door to the chat in Chats; everywhere else the chat itself */
function GroupDoorOr({ onOpen }: { onOpen: (v: Viber) => void }) {
  const door = useContext(ChatDoor);
  // ARPIT (2026-12-24 8:48 PM IST): Home shows the chat as it was; a message typed there opens the chat in Chats
  const handoff = useNextDemo();
  return door && !handoff ? <GroupDoor /> : <GroupChat onOpen={onOpen} />;
}

function GroupDoor() {
  const trip = useTrip();
  const place = (trip?.place || "Manali").split(",")[0];
  const last = groupLines.at(-1)!;
  const preview = useNextDemo();
  const [draft, setDraft] = useState("");
  if (preview)
    // the demo: a live preview of the chat; sending opens the chat in Chats with the message in it, like WhatsApp
    return (
      <section className={s.nudge} aria-label={`${place} group chat`}>
        <Faces ids={vibers.slice(0, 4).map((v) => v.id)} more={20} />
        <b>{place} group chat · 24 Vibers on your dates</b>
        <ol className="grid w-full gap-1.5" aria-label="Latest messages">
          {groupLines.slice(-3).map((l, i) => (
            <li key={i} className="text-[14px]">
              <b>{byId(l.from).name}</b> {l.text}
            </li>
          ))}
        </ol>
        <form
          className="flex w-full gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const t = draft.trim();
            if (!t) return;
            setDraft("");
            sayInGroupChat(t);
          }}
        >
          <label className="min-w-0 flex-1">
            <span className="sr-only">Message the group</span>
            <input className="field" value={draft} maxLength={500} placeholder="Message the group" onChange={(e) => setDraft(e.target.value)} />
          </label>
          <button type="submit" className="btn" disabled={!draft.trim()}>
            Send
          </button>
        </form>
        <button type="button" className="link text-sm" onClick={openGroupChat}>
          Open the group chat
        </button>
      </section>
    );
  return (
    <section className={s.nudge} aria-label={`${place} group chat`}>
      <Faces ids={vibers.slice(0, 4).map((v) => v.id)} more={20} />
      <p>
        24 Vibers on your dates in {place} are talking. Latest, from {byId(last.from).name}: &ldquo;{last.text}&rdquo;
      </p>
      <button type="button" className={s.btn2} onClick={openGroupChat}>
        Open the group chat
      </button>
    </section>
  );
}

/**
 * The trip's group chat as the first row in Chats (ARPIT, 2026-12-24). Nothing for someone just
 * looking around; a place without dates says what it takes to get in.
 */
export function TripGroupRow() {
  const facts = useTripFacts();
  if (facts.looking) return null;
  const place = (facts.place || "Manali").split(",")[0];
  const last = groupLines.at(-1)!;
  return (
    <ul className="mb-4 border-y border-ink" aria-label="Your trip">
      <li>
        <button
          type="button"
          onClick={openGroupChat}
          className="flex w-full items-center gap-3 p-4 text-left hover:bg-sand"
        >
          <span
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent-wash text-xs font-semibold text-ink2"
            aria-hidden="true"
          >
            {facts.hasDates ? 24 : "+"}
          </span>
          <span className="min-w-0 flex-1">
            <b className="block">{place} group chat</b>
            <small className="block truncate text-muted">
              {facts.hasDates ? `${byId(last.from).name}: ${last.text}` : "Add your dates to join"}
            </small>
          </span>
          <small className="text-muted">Group</small>
        </button>
      </li>
    </ul>
  );
}

function GroupChat({ onOpen }: { onOpen: (v: Viber) => void }) {
  const trip = useTrip();
  const me = useDemo((d) => d.me);
  const place = trip?.place || "Manali";
  const to = me.dateTo ? parseDay(me.dateTo) : me.dateFrom ? parseDay(me.dateFrom) : null;
  const [cards, setCards] = useState<Card[]>(sampleCards);
  const [planned, setPlanned] = useState<string[]>([]);
  const [caught, setCaught] = useState(false);
  const demo = useStep(PARKED);
  const voteStep = useStep(6);
  const pageStep = useStep(7);
  const [sent, setSent] = useState<string[]>([]);
  const [mineFeed, setMineFeed] = useState<({ kind: "msg"; text: string } | { kind: "card"; id: string })[]>([]);
  const [making, setMaking] = useState(false);
  const [draft, setDraft] = useState("");
  const [view, setView] = useState<"chat" | "people" | "leave">("chat");
  const [left, setLeft] = useState(false);
  const [crowd, setCrowd] = useState(0);
  const members = [...vibers.slice(crowd * 3), ...vibers.slice(0, crowd * 3)];
  const count = 24 - crowd * 5;
  const ideas = ["Who's on the early bus?", "Count me in for sunset", "Best thali nearby?"].filter(
    (x) => !sent.includes(x),
  );

  // on Home's tab the chat hands a message over to Chats and opens it there, like WhatsApp
  const onHome = useContext(ChatDoor);
  const live = useNextDemo();
  const handoff = onHome && live;
  const say = (t: string) => {
    if (handoff) {
      setSent((v) => [...v, t]);
      sayInGroupChat(t);
      return;
    }
    setSent((v) => [...v, t]);
    setMineFeed((v) => [...v, { kind: "msg", text: t }]);
  };
  // a message sent from Home's preview lands here (demo; chatDoor.ts)
  useEffect(() => {
    if (handoff) return;
    const take = () => {
      const got = takeGroupMessages();
      if (got.length) {
        setSent((v) => [...v, ...got]);
        setMineFeed((v) => [...v, ...got.map((text) => ({ kind: "msg" as const, text }))]);
        // like WhatsApp: the chat opens at your message, just above the box
        setTimeout(() => {
          document.getElementById("group-compose")?.scrollIntoView({ block: "end" });
        }, 350);
      }
    };
    take();
    addEventListener("vc:group-say", take);
    return () => removeEventListener("vc:group-say", take);
  }, [handoff]);
  const update = (id: string, f: (c: Card) => Card) => setCards((v) => v.map((c) => (c.id === id ? f(c) : c)));
  const card = (c: Card) =>
    c.kind === "ask" ? (
      <AskCard key={c.id} a={c} onToggle={() => update(c.id, (x) => ({ ...(x as Ask), mine: !(x as Ask).mine }))} />
    ) : (
      <PollCard
        key={c.id}
        p={c}
        onVote={(i) => update(c.id, (x) => ({ ...(x as Poll), my: (x as Poll).my === i ? null : i }))}
        onPlan={
          !voteStep || planned.includes(c.id)
            ? undefined
            : (leader) => {
                // the poll's leading answer becomes a count-me-in card everyone can join
                const id = `plan-${c.id}`;
                const title = `${c.q.split(/[:?]/)[0].trim()}: ${leader.toLowerCase()}`;
                setCards((v) => [...v, { kind: "ask", id, by: "me", title, need: 6, when: "", cost: 0, joined: 1, mine: false }]);
                setMineFeed((v) => [...v, { kind: "card", id }]);
                setPlanned((v) => [...v, c.id]);
                if (pageStep) {
                  // step 7: the winner becomes a real plan with its own page (ARPIT's screens, 2026-12-24)
                  const now = Date.now();
                  let startsAt = startOf({ day: 0, time: "17:30" }, now);
                  if (startsAt < now) startsAt = startOf({ day: 1, time: "17:30" }, now);
                  planActions.create({ id: `vote-${c.id}-${now.toString(36)}`, kind: /sunset/i.test(c.q) ? "sunset" : "other", title, area: "old_manali", spot: leader, startsAt, durationHours: 2, spots: 8, hostId: "me", goingIds: [], sample: false });
                  toast("It's a plan. Find it on Quick plans, under Your plans.");
                } else toast("Posted to the group. Now people can say they're in.");
              }
        }
      />
    );
  // what you missed, in two lines (ARPIT's screens, "Vibey's catch-up", 2026-12-24)
  const cab = cards.find((c): c is Ask => c.kind === "ask" && c.id === "cab");
  const poll = cards.find((c): c is Poll => c.kind === "poll" && c.id === "sunset");
  const seatsLeft = cab ? cab.need - cab.joined - (cab.mine ? 1 : 0) : 0;
  const lead = poll ? [...poll.options].sort((a, b) => poll.votes[poll.options.indexOf(b)] - poll.votes[poll.options.indexOf(a)])[0] : "";

  if (left)
    return (
      <section id="ph-chats" className={s.nudge} aria-label={`${place} group chat`}>
        <p>You left the {place} group. Your trip is still on, you&apos;re just not in a chat.</p>
        <button type="button" className={s.btn2} onClick={() => setLeft(false)}>
          Join again
        </button>
      </section>
    );

  return (
    <>
      <section className={s.nudge} aria-label="On your dates">
        <Faces ids={members.slice(0, 4).map((v) => v.id)} more={count - 4} />
        <p>
          {count} Vibers on your dates in {place} are already talking. You&apos;re in
          {to ? ` until ${short(to)}` : ""}.
        </p>
        <button
          type="button"
          className={s.btn2}
          onClick={() => document.getElementById("ph-group-msg")?.focus()}
        >
          Say hi to the group
        </button>
      </section>
      <section id="ph-chats" className={s.chat} aria-label={`${place} group chat`}>
        <button
          type="button"
          className={s.chatHead}
          aria-expanded={view === "people"}
          onClick={() => setView(view === "people" ? "chat" : "people")}
        >
          <Faces ids={members.slice(0, 3).map((v) => v.id)} />
          <span>
            <b>{place}</b>
            <small>
              {count} on your dates{to ? ` · you're in until ${short(to)}` : ""} · {view === "people" ? "Back to chat" : "See people"}
            </small>
          </span>
        </button>

        {view === "people" ? (
          <ul className={s.who} aria-label="People in this chat">
            {members.map((v) => (
              <li key={v.id}>
                <button type="button" onClick={() => onOpen(v)}>
                  <Face v={v} />
                  <span>
                    <b>{v.name}</b>
                    <small>From {v.from}, {v.likes[0].toLowerCase()}</small>
                  </span>
                  <span className={s.tag}>Profile</span>
                </button>
              </li>
            ))}
            <li className={s.groupNote}>Everyone in the chat shows here. No lurking.</li>
          </ul>
        ) : (
          <>
            {/* ARPIT: the group you land in should feel meant, not random */}
            <p className={s.fate}>
              Of all the groups in {place.split(",")[0]} on these dates, you walked into this one.
              Coincidence is a strong word.
            </p>
            <p className={s.groupNote}>You joined today. You can read back 7 days, nothing older.</p>
            {demo && (
            <div className={s.task} role="group" aria-label="Catch-up">
              <div className={s.row}>
                <b>Vibey&apos;s catch-up</b>
                <button type="button" className={s.catchToggle} aria-expanded={!caught} onClick={() => setCaught(!caught)}>
                  {caught ? "Show" : "Hide"}
                </button>
              </div>
              {!caught && (
                <span className={s.k}>
                  {seatsLeft > 0 ? `${seatsLeft === 1 ? "One cab seat is" : `${seatsLeft} cab seats are`} left for the morning. ` : "The cab is full. "}
                  {lead ? `${byId("jas").name} is taking votes on sunset, and "${lead}" leads.` : ""}
                </span>
              )}
            </div>
            )}
            {cards.slice(0, 1).map(card)}
            <div className={s.msgs}>
              {groupLines.map((m) => (
                <p key={m.text} className={s.them}>
                  <small className={s.from}>{byId(m.from).name}</small>
                  {m.text}
                </p>
              ))}
            </div>
            {cards.slice(1, 2).map(card)}
            <div className={s.msgs}>
              {mineFeed.map((f, i) =>
                f.kind === "msg" ? (
                  <p key={i} className={s.mine}>
                    {f.text}
                  </p>
                ) : null,
              )}
            </div>
            {mineFeed.filter((f) => f.kind === "card").map((f) => {
              const c = cards.find((x) => x.id === (f as { id: string }).id);
              return c ? card(c) : null;
            })}
            {ideas.length > 0 && (
              <div className={s.ideas} aria-label="Reply ideas">
                {ideas.map((x) => (
                  <button
                    key={x}
                    type="button"
                    onClick={() => say(x)}
                  >
                    {x}
                  </button>
                ))}
              </div>
            )}
            {making && (
              <MakeCard
                onClose={() => setMaking(false)}
                onPost={(c) => {
                  setCards((v) => [...v, c]);
                  setMineFeed((v) => [...v, { kind: "card", id: c.id }]);
                  setMaking(false);
                  toast(c.kind === "poll" ? "Poll posted. Democracy, but for momos." : "Posted. Now we wait for the yeses.");
                }}
              />
            )}
            <form
              id="group-compose"
              className={s.compose}
              onSubmit={(e) => {
                e.preventDefault();
                const t = draft.trim();
                if (!t) return;
                say(t);
                setDraft("");
              }}
            >
              <button
                type="button"
                className={s.plus}
                aria-label="Post a count-me-in card or a poll"
                aria-expanded={making}
                onClick={() => setMaking(!making)}
              >
                +
              </button>
              <label className="sr-only" htmlFor="ph-group-msg">
                Message the {place} group
              </label>
              <input
                id="ph-group-msg"
                value={draft}
                maxLength={1000}
                autoComplete="off"
                placeholder="Say something to the group"
                onChange={(e) => setDraft(e.target.value)}
              />
              <button type="submit" disabled={!draft.trim()}>
                Send
              </button>
            </form>
          </>
        )}

        {view === "leave" ? (
          // Leave asks first: switch to another group on the same dates, or really leave (ARPIT)
          <div className={s.leaveAsk} role="group" aria-label="Leave the chat">
            <p>Heading out? Try another group on the same dates, or leave for good. Everyone sees you go.</p>
            <div>
              <button
                type="button"
                className={s.btn2}
                onClick={() => {
                  setCrowd((c) => (c + 1) % 3);
                  setView("chat");
                  toast("Same dates, new crowd. Switch again whenever you like.");
                }}
              >
                Switch group
              </button>
              <button type="button" className={s.btn2} onClick={() => setLeft(true)}>
                Leave chat
              </button>
              <button type="button" className={s.linkBtn} onClick={() => setView("chat")}>
                Stay
              </button>
            </div>
          </div>
        ) : (
          <div className={s.groupFoot}>
            <button type="button" onClick={() => setView("leave")}>
              Leave
            </button>
          </div>
        )}
      </section>
    </>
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
  // place-first demo: Connect is one of the moments that asks for dates (only if there are none)
  const pf = usePlaceFirst();
  const link = useDemo((d) => d.connections[v.id]);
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
        {pf && !mine && (
          <button
            type="button"
            className={`btn ${s.full}`}
            disabled={link === "requested" || link === "connected"}
            onClick={() => (link === "incoming" ? actions.acceptConnection(v.id) : actions.requestConnection(v.id))}
          >
            {link === "connected"
              ? "Connected"
              : link === "requested"
                ? "Asked. Waiting on them"
                : link === "incoming"
                  ? `${v.name} said hi. Say yes`
                  : `Connect with ${v.name}`}
          </button>
        )}
        {/* a way from the quick look to everything (ARPIT, 2026-12-21) */}
        <Link
          href={v.id === "me" ? "/profile" : `/people/${v.id}`}
          className={`${s.btn2} ${s.full}`}
          onClick={onClose}
        >
          {mine ? "See your full profile" : `See ${v.name}'s full profile`}
        </Link>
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

