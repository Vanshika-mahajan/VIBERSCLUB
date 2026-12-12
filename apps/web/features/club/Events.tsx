"use client";

import { FoldParts } from "@/components/FoldParts";
import { usePolish } from "@/features/polish/polish";

import { VibersConnectBand } from "@/features/events/VibersConnect";
import Link from "next/link";
import { useMemo, useState } from "react";
import { areas, interestById } from "@/lib/taxonomy";
import { actions, useDemo } from "@/lib/demo/store";
import {
  allEvents,
  eventDate,
  firstName,
  price,
  viberById,
} from "@/lib/demo/people";
import { toast } from "@/components/ui";
import { useToday } from "@/lib/demo/useToday";
import { Photo, SampleTag, useMyThought } from "./shared";
import s from "./club.module.css";
import { AGE_BANDS, ageLabel, fitsAge, inBand } from "@/lib/demo/ages";
import { AgeCheckSheet, useMyAge } from "@/features/trust/AgeCheck";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "you", label: "For you" },
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "free", label: "Free" },
  { id: "going", label: "Going" },
] as const;
type Filter = (typeof FILTERS)[number]["id"];

/** Events: what's on in the valley, with a one-tap join (or waitlist when it's full). */
export function Events() {
  const polish = usePolish();
  const hosted = useDemo((st) => st.hosted);
  const rsvps = useDemo((st) => st.rsvps);
  const blocked = useDemo((st) => st.blocked);
  const thought = useMyThought();
  const today = useToday();
  const [filter, setFilter] = useState<Filter>("all");
  const [age, setAge] = useState<AgeView>("any");
  const myAge = useMyAge();
  const [verifying, setVerifying] = useState(false);

  const list = useMemo(() => {
    const mine = new Set(thought.interests);
    const fit = (ids: string[]) => ids.filter((i) => mine.has(i)).length;
    return allEvents(hosted)
      .filter((e) => !blocked.includes(e.hostId))
      .filter((e) => {
        if (filter === "you") return fit(e.interests) > 0;
        if (filter === "today") return e.dayOffset === 0;
        if (filter === "week") return e.dayOffset < 7;
        if (filter === "free") return e.priceInr === 0;
        if (filter === "going") return Boolean(rsvps[e.id]);
        return true;
      })
      .filter((e) => {
        if (age === "any") return true;
        if (age === "open") return !e.ages;
        if (age === "mine") return myAge === null || fitsAge(e.ages, myAge);
        return inBand(e.ages, AGE_BANDS[age]);
      })
      .sort(
        (a, b) =>
          (filter === "you" ? fit(b.interests) - fit(a.interests) : 0) ||
          a.dayOffset - b.dayOffset ||
          a.time.localeCompare(b.time),
      );
  }, [hosted, rsvps, blocked, filter, thought, age, myAge]);

  return (
    <section aria-labelledby="events-title" className={s.issue}>
      <div className={s.sectionHead}>
        <div>
          <h2 id="events-title" className={s.h2}>
            What&apos;s on in the valley
          </h2>
          <p className={`${s.muted} ${s.small}`} style={{ margin: "4px 0 0" }}>
            Treks, café crawls, bonfires and workshops, hosted by Vibers at verified properties in Manali.
          </p>
        </div>
        <Link href="/events/new" className={s.btn}>
          Host an event
        </Link>
      </div>
      {polish ? (
        <FoldParts
          perch="events"
          perchSide="left"
          inline
          label="Parts of Events"
          parts={[
            { id: "on", title: "What's on in the valley", line: "Treks, crawls, bonfires. Pick one.", node: (
              <>
      <div
        className={s.chips}
        role="group"
        aria-label="Filter events"
        style={{ marginBottom: 18 }}
      >
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={s.chip}
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
        <AgeFilter value={age} onChange={setAge} myAge={myAge} />
      </div>
      {list.length === 0 ? (
        <div className={s.empty}>
          Nothing here yet. Try another filter, or host something yourself.
        </div>
      ) : (
        <ul
          className={s.grid}
          style={{ listStyle: "none", margin: 0, padding: 0 }}
        >
          {list.map((e) => {
            const host = viberById[e.hostId];
            const status = rsvps[e.id];
            const going = e.goingIds.length + (status === "going" ? 1 : 0);
            const full = e.goingIds.length >= e.capacity;
            const when = today ? eventDate(e, today) : null;
            return (
              <li key={e.id} className={`${s.card} ${s.eventCard}`}>
                <Photo src={e.photoUrl} className={s.eventPhoto}>
                  <span className={s.date} aria-hidden="true">
                    <span>
                      {when
                        ? when.toLocaleDateString("en-IN", { month: "short" })
                        : e.dayOffset === 0
                          ? "Today"
                          : `+${e.dayOffset}d`}
                    </span>
                    <b>{when ? when.getDate() : ""}</b>
                  </span>
                  <span className={s.price}>{price(e)}</span>
                </Photo>
                <div className={s.eventBody}>
                  <Link
                    href={`/events/${e.id}`}
                    className={s.h3}
                    style={{ color: "inherit", textDecoration: "none" }}
                  >
                    {e.title}
                  </Link>
                  <p className={`${s.muted} ${s.small}`}>
                    {e.dayOffset === 0
                      ? "Today"
                      : e.dayOffset === 1
                        ? "Tomorrow"
                        : when
                          ? when.toLocaleDateString("en-IN", {
                              weekday: "long",
                            })
                          : ""}{" "}
                    · {e.time} · {areas[e.area].label}
                  </p>
                  <div className={s.chips} style={{ gap: 5 }}>
                    <span className={s.ageTag} title={e.ages ? `For ages ${ageLabel(e.ages)}` : "Open to everyone"}>
                      {e.ages ? `Ages ${ageLabel(e.ages)}` : "All ages"}
                    </span>
                    {e.interests.slice(0, 3).map((i) => (
                      <span
                        key={i}
                        className={s.tag}
                        data-tone={
                          thought.interests.includes(i) ? undefined : "clover"
                        }
                      >
                        {interestById[i]?.label ?? i}
                      </span>
                    ))}
                  </div>
                  <div style={{ marginTop: 2 }}>
                    <div className={s.seats} aria-hidden="true">
                      <i
                        style={{
                          width: `${Math.min(100, (going / e.capacity) * 100)}%`,
                        }}
                      />
                    </div>
                    <p
                      className={`${s.muted} ${s.small}`}
                      style={{ marginTop: 5 }}
                    >
                      {going} of {e.capacity} going
                      {host ? ` · hosted by ${firstName(host)}` : ""}
                    </p>
                  </div>
                  <div
                    className={s.row}
                    style={{ marginTop: "auto", paddingTop: 6 }}
                  >
                    {status ? (
                      <button
                        type="button"
                        className={s.ghost}
                        onClick={() => {
                          actions.leave(e.id);
                          toast(`You left ${e.title}.`);
                        }}
                      >
                        {status === "going" ? "Going ✓" : "On the waitlist"} ·
                        Leave
                      </button>
                    ) : myAge === null && e.ages ? (
                      <button type="button" className={s.ghost} onClick={() => setVerifying(true)}>
                        Verify age to join
                      </button>
                    ) : myAge !== null && !fitsAge(e.ages, myAge) ? (
                      <span className={`${s.muted} ${s.small}`}>
                        {myAge < 18 ? "18+ only" : `For ages ${ageLabel(e.ages)}`}
                      </span>
                    ) : (
                      <button
                        type="button"
                        className={s.btn}
                        data-tone="rose"
                        onClick={() => {
                          const r = actions.rsvp(e);
                          toast(
                            r === "going"
                              ? `You're going to ${e.title}, and you're in its group chat.`
                              : `It's full, so you're on the waitlist.`,
                          );
                        }}
                      >
                        {full ? "Join waitlist" : "Join"}
                      </button>
                    )}
                    <Link href={`/events/${e.id}`} className={s.ghost}>
                      Details
                    </Link>
                    <span className={s.spacer} />
                    {e.sample && <SampleTag />}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
              </>
            ) },
            { id: "verified", title: "Every event is at a verified property", line: "Real venues, staff who show up.", node: <VibersConnectBand /> },
          ]}
        />
      ) : (
        <>
      <VibersConnectBand />
      <div
        className={s.chips}
        role="group"
        aria-label="Filter events"
        style={{ marginBottom: 18 }}
      >
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={s.chip}
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
        <AgeFilter value={age} onChange={setAge} myAge={myAge} />
      </div>
      {list.length === 0 ? (
        <div className={s.empty}>
          Nothing here yet. Try another filter, or host something yourself.
        </div>
      ) : (
        <ul
          className={s.grid}
          style={{ listStyle: "none", margin: 0, padding: 0 }}
        >
          {list.map((e) => {
            const host = viberById[e.hostId];
            const status = rsvps[e.id];
            const going = e.goingIds.length + (status === "going" ? 1 : 0);
            const full = e.goingIds.length >= e.capacity;
            const when = today ? eventDate(e, today) : null;
            return (
              <li key={e.id} className={`${s.card} ${s.eventCard}`}>
                <Photo src={e.photoUrl} className={s.eventPhoto}>
                  <span className={s.date} aria-hidden="true">
                    <span>
                      {when
                        ? when.toLocaleDateString("en-IN", { month: "short" })
                        : e.dayOffset === 0
                          ? "Today"
                          : `+${e.dayOffset}d`}
                    </span>
                    <b>{when ? when.getDate() : ""}</b>
                  </span>
                  <span className={s.price}>{price(e)}</span>
                </Photo>
                <div className={s.eventBody}>
                  <Link
                    href={`/events/${e.id}`}
                    className={s.h3}
                    style={{ color: "inherit", textDecoration: "none" }}
                  >
                    {e.title}
                  </Link>
                  <p className={`${s.muted} ${s.small}`}>
                    {e.dayOffset === 0
                      ? "Today"
                      : e.dayOffset === 1
                        ? "Tomorrow"
                        : when
                          ? when.toLocaleDateString("en-IN", {
                              weekday: "long",
                            })
                          : ""}{" "}
                    · {e.time} · {areas[e.area].label}
                  </p>
                  <div className={s.chips} style={{ gap: 5 }}>
                    <span className={s.ageTag} title={e.ages ? `For ages ${ageLabel(e.ages)}` : "Open to everyone"}>
                      {e.ages ? `Ages ${ageLabel(e.ages)}` : "All ages"}
                    </span>
                    {e.interests.slice(0, 3).map((i) => (
                      <span
                        key={i}
                        className={s.tag}
                        data-tone={
                          thought.interests.includes(i) ? undefined : "clover"
                        }
                      >
                        {interestById[i]?.label ?? i}
                      </span>
                    ))}
                  </div>
                  <div style={{ marginTop: 2 }}>
                    <div className={s.seats} aria-hidden="true">
                      <i
                        style={{
                          width: `${Math.min(100, (going / e.capacity) * 100)}%`,
                        }}
                      />
                    </div>
                    <p
                      className={`${s.muted} ${s.small}`}
                      style={{ marginTop: 5 }}
                    >
                      {going} of {e.capacity} going
                      {host ? ` · hosted by ${firstName(host)}` : ""}
                    </p>
                  </div>
                  <div
                    className={s.row}
                    style={{ marginTop: "auto", paddingTop: 6 }}
                  >
                    {status ? (
                      <button
                        type="button"
                        className={s.ghost}
                        onClick={() => {
                          actions.leave(e.id);
                          toast(`You left ${e.title}.`);
                        }}
                      >
                        {status === "going" ? "Going ✓" : "On the waitlist"} ·
                        Leave
                      </button>
                    ) : myAge === null && e.ages ? (
                      <button type="button" className={s.ghost} onClick={() => setVerifying(true)}>
                        Verify age to join
                      </button>
                    ) : myAge !== null && !fitsAge(e.ages, myAge) ? (
                      <span className={`${s.muted} ${s.small}`}>
                        {myAge < 18 ? "18+ only" : `For ages ${ageLabel(e.ages)}`}
                      </span>
                    ) : (
                      <button
                        type="button"
                        className={s.btn}
                        data-tone="rose"
                        onClick={() => {
                          const r = actions.rsvp(e);
                          toast(
                            r === "going"
                              ? `You're going to ${e.title}, and you're in its group chat.`
                              : `It's full, so you're on the waitlist.`,
                          );
                        }}
                      >
                        {full ? "Join waitlist" : "Join"}
                      </button>
                    )}
                    <Link href={`/events/${e.id}`} className={s.ghost}>
                      Details
                    </Link>
                    <span className={s.spacer} />
                    {e.sample && <SampleTag />}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
        </>
      )}
      {verifying && <AgeCheckSheet onClose={() => setVerifying(false)} />}
    </section>
  );
}

type AgeView = "any" | "open" | "mine" | number;

/** the age filter beside the chips: any age, fits me (once my age is checked), open-to-all only, or a band */
function AgeFilter({ value, onChange, myAge }: { value: AgeView; onChange: (v: AgeView) => void; myAge: number | null }) {
  return (
    <label className={s.chip} style={{ gap: 6 }}>
      <span>Age</span>
      <select
        value={String(value)}
        onChange={(e) => {
          const v = e.target.value;
          onChange(v === "any" || v === "open" || v === "mine" ? v : Number(v));
        }}
        style={{ background: "transparent", border: 0, font: "inherit", color: "inherit", cursor: "pointer" }}
        aria-label="Filter events by age group"
      >
        <option value="any">Any age</option>
        {myAge !== null && myAge >= 18 && <option value="mine">Fits me ({myAge})</option>}
        {AGE_BANDS.map((b, i) => (
          <option key={b.label} value={i}>
            {b.label}
          </option>
        ))}
        <option value="open">Open to everyone</option>
      </select>
    </label>
  );
}
