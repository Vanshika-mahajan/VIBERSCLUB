"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Avatar, toast } from "@/components/ui";
import { firstName, viberById } from "@/lib/demo/people";
import { interestById } from "@/lib/taxonomy";
import s from "./touch.module.css";

/*
 * "Stay in touch?" after any plan or event (ARPIT, 2026-12-24, "add this feature after any plan be it quick plan
 * or events"). Pick who you'd like to see again; a chat opens only if they pick you too. Picks are private and kept
 * in this browser, like the rest of the demo (a later milestone sends them to the API).
 */
const KEY = "vibers.touch.v1";
type Entry = { picked: string[]; saved: boolean; verdict?: "loved" | "okay"; open?: boolean };
type Stored = Record<string, Entry>;
let cache: Stored | null = null;
const listeners = new Set<() => void>();
const read = (): Stored => {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Stored;
  } catch {
    cache = {};
  }
  return cache;
};
const empty: Stored = {};
const write = (next: Stored) => {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function StayInTouch({ id, people, photo }: { id: string; people: string[]; photo?: string }) {
  const all = useSyncExternalStore(subscribe, read, () => empty);
  const mine: Entry = all[id] ?? { picked: [], saved: false };
  const ids = [...new Set(people)].filter((p) => p !== "me" && viberById[p]).slice(0, 5);
  if (!ids.length) return null;
  const set = (v: Partial<Entry>) => write({ ...read(), [id]: { ...mine, ...v } });

  return (
    <section className={s.touch} aria-labelledby={`touch-${id}`}>
      <h3 id={`touch-${id}`} className={s.title}>
        Stay in touch?
      </h3>
      <p className={s.sub}>Choose who you&apos;d like to see again.</p>
      <div className={s.card}>
        {photo && <span className={s.photo} style={{ backgroundImage: `url(${photo})` }} aria-hidden="true" />}
        <p className={s.note}><span aria-hidden="true">🤝</span> Chat opens only if you both say yes. Your choices stay private.</p>
      </div>
      {mine.saved ? (
        <p className={s.done} role="status">
          {mine.picked.length
            ? `Saved. If ${mine.picked.length === 1 ? firstName(viberById[mine.picked[0]]) : "they"} pick${mine.picked.length === 1 ? "s" : ""} you too, a chat opens.`
            : "Saved. No picks this time, and nobody will know."}{" "}
          <button type="button" className="link" onClick={() => set({ saved: false })}>
            Change
          </button>
        </p>
      ) : (
        <>
          <ul className={s.list}>
            {ids.map((pid) => {
              const v = viberById[pid];
              const on = mine.picked.includes(pid);
              const tag = v.interests.map((i) => interestById[i]?.label).find(Boolean) ?? v.role;
              return (
                <li key={pid}>
                  <Avatar name={v.name} src={v.photoUrl} size={44} />
                  <span className={s.who}>
                    <b>{firstName(v)}</b>
                    <small>{tag}</small>
                  </span>
                  <button
                    type="button"
                    className={s.pick}
                    aria-pressed={on}
                    onClick={() => set({ picked: on ? mine.picked.filter((x) => x !== pid) : [...mine.picked, pid] })}
                  >
                    {on ? "✓ Selected" : "Choose"}
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            className={`btn ${s.save}`}
            onClick={() => {
              set({ saved: true });
              if (mine.picked.length) toast("Saved. Anyone who picks you too, you can chat.");
            }}
          >
            Save my choices <span aria-hidden="true">✓</span>
          </button>
          <button type="button" className={`link ${s.skip}`} onClick={() => set({ picked: [], saved: true })}>
            No thanks
          </button>
        </>
      )}
    </section>
  );
}

/**
 * The day after, then Stay in touch (ARPIT's screens 13 and 14, 2026-12-24): the group photo the host shared,
 * "How was the meetup?", and only then the Vibers you'd like to see again. Same for a quick plan or an event.
 */
export function AfterTogether({ id, people, title, day, host }: { id: string; people: string[]; title: string; day: number; host: string }) {
  const all = useSyncExternalStore(subscribe, read, () => empty);
  const mine: Entry = all[id] ?? { picked: [], saved: false };
  const set = (v: Partial<Entry>) => write({ ...read(), [id]: { ...mine, ...v } });
  const who = viberById[host];
  if (mine.open || mine.saved) return <StayInTouch id={id} people={people} photo={GROUP_PHOTO} />;
  const date = day ? new Date(day).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : "";
  return (
    <section className={s.touch} aria-labelledby={`day-${id}`}>
      <p className="kicker">Manali{date ? ` · ${date}` : ""}</p>
      <h3 id={`day-${id}`} className={s.title}>
        Your day together
      </h3>
      <p className={s.sub}>{title}</p>
      <figure className={s.shot}>
        <img src={GROUP_PHOTO} alt={`The group after ${title}`} />
        <figcaption>
          {who && <Avatar name={who.name} src={who.photoUrl} size={30} />}
          <b>{who ? `${firstName(who)} shared this` : "Shared with the group"}</b>
          <span>Group only</span>
        </figcaption>
      </figure>
      <div className={s.ask}>
        <b>How was the meetup?</b>
        <div>
          <button type="button" className={s.pick} aria-pressed={mine.verdict === "loved"} onClick={() => set({ verdict: "loved" })}>
            {mine.verdict === "loved" ? "✓ " : ""}Loved it
          </button>
          <button type="button" className={s.pick} aria-pressed={mine.verdict === "okay"} onClick={() => set({ verdict: "okay" })}>
            {mine.verdict === "okay" ? "✓ " : ""}It was okay
          </button>
        </div>
      </div>
      <button type="button" className={`btn ${s.save}`} onClick={() => set({ open: true })}>
        Stay in touch
      </button>
      <Link href="/plans" className={`link ${s.skip}`}>
        Report a problem
      </Link>
    </section>
  );
}
/** the group's photo from ARPIT's screens (public/daily/selfie.webp) */
const GROUP_PHOTO = "/daily/selfie.webp";
