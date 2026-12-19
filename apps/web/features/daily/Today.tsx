"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { portrait } from "@/features/club/shared";
import { useNow } from "@/features/live/live";
import { OPEN_TAB } from "@/features/home/tabs/sections";
import { firstName, vibers } from "@/lib/demo/people";
import { overlapDays, parseDay, stayOf } from "@/lib/demo/dates";
import { actions, useDemo } from "@/lib/demo/store";
import { interestById } from "@/lib/taxonomy";
import { hashtag } from "@/features/discover/interpret";
import { allPlans, isIn, peopleIn, placeLabel, planStatus, usePlansState } from "@/lib/demo/plans";
import { daily, dayOf, questions, seed, streak, useDailyState } from "./daily";
import s from "./today.module.css";

const DAY = 86_400_000;
const openTab = (id: string) => window.dispatchEvent(new CustomEvent(OPEN_TAB, { detail: id }));

/**
 * Today in the club: three small things that are new every day, at the top of Your vibe. Each one is
 * a single tap: meet today's pick, answer today's question, check your trip. See daily.ts for why.
 */
export function TodayInTheClub() {
  const now = useNow();
  const day = now ? dayOf(now) : "";
  useEffect(() => {
    if (day) daily.visit(day);
  }, [day]);

  return (
    <section className={s.today} aria-labelledby="today-title">
      <div className={s.head}>
        <h2 id="today-title" className={s.title}>
          Today in the club
        </h2>
        <p className={s.sub}>{now ? new Date(now).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) : "\u00a0"} · new every morning</p>
      </div>
      {now ? <UpNext now={now} /> : null}
      {now ? (
        <div className={s.grid}>
          <Pick now={now} day={day} />
          <Question day={day} />
          <Trip now={now} day={day} />
        </div>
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

/** the Vibers whose stay meets yours (everyone around today when you have no dates yet) */
function useOnMyDates(now: number) {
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
        const st = stayOf(v, today);
        const shared = v.interests.filter((i) => me.interests.includes(i));
        return { v, stay: st, shared, overlap: st.kind === "local" ? 1 : overlapDays(mine, st) };
      })
      .filter((x) => x.overlap > 0);
  }, [me, blocked, now]);
}

/** I. Today's pick: one Viber a day, face down until you tap; then say hi about one thing you share */
function Pick({ now, day }: { now: number; day: string }) {
  const st = useDailyState();
  const connections = useDemo((d) => d.connections);
  const around = useOnMyDates(now);
  const pick = useMemo(() => {
    // the best few by shared interests, then one of them by the day, so it changes every morning
    const pool = [...around].filter((x) => !connections[x.v.id]).sort((a, b) => b.shared.length - a.shared.length).slice(0, 6);
    return pool.length ? pool[seed(day) % pool.length] : undefined;
  }, [around, connections, day]);
  const shown = st.revealed[day] ? around.find((x) => x.v.id === st.revealed[day]) ?? pick : undefined;
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const left = midnight.getTime() - now;
  const next = `${Math.floor(left / 3_600_000)}h ${Math.floor((left % 3_600_000) / 60_000)}m`;

  if (!pick && !shown)
    return (
      <article className={s.tile}>
        <p className={s.label}>Today&apos;s pick</p>
        <p className={s.big}>You&apos;ve met everyone on your dates.</p>
        <p className={s.note}>New pick in {next}.</p>
      </article>
    );

  if (!shown)
    return (
      <article className={`${s.tile} ${s.dark}`}>
        <p className={s.label}>Today&apos;s pick</p>
        <p className={s.big}>One Viber on your dates, picked for you.</p>
        <p className={s.note}>A new one every morning. Nobody else gets this pick today.</p>
        <button type="button" className={`btn ${s.cta}`} onClick={() => pick && daily.reveal(day, pick.v.id)}>
          Meet today&apos;s pick
        </button>
      </article>
    );

  const v = shown.v;
  const said = st.saidHi[v.id];
  const conn = connections[v.id];
  const shared = shown.shared.length ? shown.shared : v.interests.slice(0, 2);
  return (
    <article className={`${s.tile} ${s.reveal}`}>
      <p className={s.label}>Today&apos;s pick</p>
      <div className={s.person}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={v.photoUrl || portrait(v.name)} alt="" className={s.face} style={{ objectPosition: v.photoPosition }} />
        <div>
          <Link href={`/vibers/${v.id}`} className={s.name}>
            {v.name}
          </Link>
          <p className={s.note}>
            {shown.stay.kind === "local" ? "Lives here" : "Here on your dates"}
            {shown.shared.length ? ` · you share ${shown.shared.length}` : ""}
          </p>
        </div>
      </div>
      {said ? (
        <p className={s.done} role="status">
          {conn === "connected" ? (
            <>
              You&apos;re connected.{" "}
              <Link href={`/chats?with=${v.id}`} className="link">
                Ask about {hashtag(interestById[said]?.label ?? said)}
              </Link>
            </>
          ) : (
            <>Hi sent about {hashtag(interestById[said]?.label ?? said)}. When {firstName(v)} says yes, the chat opens on it.</>
          )}
        </p>
      ) : (
        <>
          <p className={s.ask}>Say hi about one thing:</p>
          <div className={s.chips}>
            {shared.map((i) => (
              <button
                key={i}
                type="button"
                className={s.hi}
                onClick={() => {
                  daily.sayHi(v.id, i);
                  actions.requestConnection(v.id);
                }}
              >
                {hashtag(interestById[i]?.label ?? i)}
              </button>
            ))}
          </div>
        </>
      )}
      <p className={s.foot}>Next pick in {next}</p>
    </article>
  );
}

/** II. Question of the day: two big buttons, then how the club split and a way to make it real */
function Question({ day }: { day: string }) {
  const st = useDailyState();
  const q = questions[seed(`q${day}`) % questions.length];
  const mine = st.answers[day];
  // a stand-in split until the API counts real answers
  const left = 35 + (seed(`s${day}`) % 31);
  const same = 4 + (seed(`n${day}`) % 17);

  return (
    <article className={`${s.tile} ${s.sage}`}>
      <p className={s.label}>Question of the day</p>
      <p className={s.big}>
        {q[0]} or {q[1].charAt(0).toLowerCase() + q[1].slice(1)}?
      </p>
      {mine === undefined ? (
        <div className={s.either}>
          {q.map((a, i) => (
            <button key={a} type="button" className={s.option} onClick={() => daily.answer(day, i as 0 | 1)}>
              {a}
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className={s.split} role="img" aria-label={`${left}% said ${q[0]}, ${100 - left}% said ${q[1]}`}>
            {q.map((a, i) => (
              <div key={a} className={`${s.row} ${mine === i ? s.mine : ""}`}>
                <span className={s.bar} style={{ width: `${i ? 100 - left : left}%` }} />
                <span className={s.rowText}>
                  {a}
                  {mine === i ? " · you" : ""}
                </span>
                <b>{i ? 100 - left : left}%</b>
              </div>
            ))}
          </div>
          <p className={s.note}>{same} Vibers on your dates picked the same.</p>
          <button type="button" className={`btn ${s.cta}`} onClick={() => openTab("plans")}>
            Make it a plan
          </button>
        </>
      )}
      <p className={s.foot}>A new question tomorrow</p>
    </article>
  );
}

/** III. Your trip: the countdown, who is new on your dates, and your days in a row */
function Trip({ now, day }: { now: number; day: string }) {
  const me = useDemo((d) => d.me);
  const st = useDailyState();
  const around = useOnMyDates(now);
  const run = Math.max(1, streak(st.visits, now));
  // the ones who "arrived" on the club since yesterday: a few, changing every day
  const fresh = useMemo(() => {
    const n = 1 + (seed(`f${day}`) % 3);
    return around.filter((x) => x.stay.kind === "visiting").slice(seed(day) % 4, (seed(day) % 4) + n);
  }, [around, day]);

  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const from = me.dateFrom ? parseDay(me.dateFrom) : undefined;
  const to = me.dateTo ? parseDay(me.dateTo) : from;
  let head = "Add your dates";
  let line = "Tell us when. We'll show who's here then.";
  if (from && to) {
    const until = Math.round((from.getTime() - today.getTime()) / DAY);
    const total = Math.round((to.getTime() - from.getTime()) / DAY) + 1;
    if (until > 0) {
      head = until === 1 ? "Your trip starts tomorrow" : `Your trip in ${until} days`;
      line = `${around.length} Vibers will be around then.`;
    } else if (today <= to) {
      head = `Day ${1 - until} of ${total}`;
      line = `${around.length} Vibers are here with you.`;
    } else {
      head = "Back home?";
      line = "Add your next trip and keep your people.";
    }
  }

  return (
    <article className={s.tile}>
      <p className={s.label}>Your trip</p>
      <p className={s.big}>{head}</p>
      <p className={s.note}>{line}</p>
      {from ? (
        fresh.length > 0 && (
          <button type="button" className={s.fresh} onClick={() => openTab("vibers-like-you")}>
            <span className={s.faces} aria-hidden="true">
              {fresh.map((x) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={x.v.id} src={x.v.photoUrl || portrait(x.v.name)} alt="" style={{ objectPosition: x.v.photoPosition }} />
              ))}
            </span>
            <span>
              {fresh.length} new on your dates since yesterday <span className="arrow" aria-hidden="true">→</span>
            </span>
          </button>
        )
      ) : (
        <DatesNow />
      )}
      <div className={s.streak}>
        <span className={s.dots} aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} className={i < Math.min(run, 7) ? s.on : ""} />
          ))}
        </span>
        <span>{run === 1 ? "Day 1 in the club. Come back tomorrow." : `${run} days in a row`}</span>
      </div>
    </article>
  );
}

/** the dates, right here, so a first visit is one step (the full trip card stays below) */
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
        Show who&apos;s here
      </button>
    </form>
  );
}

/**
 * Up next: your next plan, tracked like a ride or a food order (Uber, Zomato): a countdown and three
 * steps, so you never have to go looking for it. With no plan yet, one tap opens Quick plans.
 */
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
  // a plan you were in that ended in the last two days and that you have not checked in on yet
  const done = useMemo(
    () =>
      allPlans(ps, now).find(
        (p) => isIn(ps, p) && p.hostId !== "me" && planStatus(p, now) === "ended" && now - p.startsAt < 2 * DAY && !st.checkins[p.id],
      ),
    [ps, now, st.checkins],
  );
  const [said, setSaid] = useState<{ id: string; how: "good" | "off" } | null>(null);
  if (said)
    return (
      <div className={s.upnext} role="status">
        <span className={s.upLabel}>Thanks</span>
        <span className={s.upMain}>
          {said.how === "good" ? "Glad it went well. Same crew again?" : "Sorry it wasn't right. You can raise a flag, and someone acts on it."}
        </span>
        {said.how === "good" ? (
          <button type="button" className={s.upGo} onClick={() => openTab("plans")}>
            Plan another <span className="arrow" aria-hidden="true">→</span>
          </button>
        ) : (
          <Link href="/plans" className={s.upGo}>
            Raise a flag <span className="arrow" aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    );
  if (done)
    return (
      <div className={s.upnext}>
        <span className={s.upLabel}>Check-in</span>
        <span className={s.upMain}>
          How was <b>{done.title}</b>?
        </span>
        <span className={s.how}>
          {(["good", "off"] as const).map((h) => (
            <button
              key={h}
              type="button"
              className={s.hi}
              onClick={() => {
                daily.checkin(done.id, h);
                setSaid({ id: done.id, how: h });
              }}
            >
              {h === "good" ? "It went well" : "Something was off"}
            </button>
          ))}
        </span>
      </div>
    );
  if (!next)
    return (
      <button type="button" className={s.upnext} onClick={() => openTab("plans")}>
        <span className={s.upLabel}>Up next</span>
        <span className={s.upMain}>Nothing planned yet. Plans near you start soon.</span>
        <span className={s.upGo}>
          Find one <span className="arrow" aria-hidden="true">→</span>
        </span>
      </button>
    );
  const live = planStatus(next, now) === "now";
  const mins = Math.max(0, Math.round((next.startsAt - now) / 60_000));
  const when = live ? "Happening now" : mins < 60 ? `Starts in ${mins} min` : `Starts in ${Math.floor(mins / 60)}h ${mins % 60}m`;
  const steps = ["You're in", live ? "Head to the spot" : "Meet at the spot", "Tell us how it went"];
  const at = live ? 1 : 0;
  return (
    <button type="button" className={s.upnext} onClick={() => openTab("plans")}>
      <span className={s.upLabel}>Up next</span>
      <span className={s.upMain}>
        <b>{next.title}</b> · {next.spot}, {placeLabel(next)} · {peopleIn(ps, next)} going
      </span>
      <span className={s.upWhen}>{when}</span>
      <span className={s.steps} aria-label={`Step ${at + 1} of 3: ${steps[at]}`}>
        {steps.map((t, i) => (
          <span key={t} className={i <= at ? s.stepOn : ""}>
            {t}
          </span>
        ))}
      </span>
    </button>
  );
}
