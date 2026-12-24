"use client";

import { useSyncExternalStore } from "react";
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
type Stored = Record<string, { picked: string[]; saved: boolean }>;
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
  const mine = all[id] ?? { picked: [], saved: false };
  const ids = [...new Set(people)].filter((p) => p !== "me" && viberById[p]).slice(0, 5);
  if (!ids.length) return null;
  const set = (v: Partial<(typeof mine)>) => write({ ...read(), [id]: { ...mine, ...v } });

  return (
    <section className={s.touch} aria-labelledby={`touch-${id}`}>
      <h3 id={`touch-${id}`} className={s.title}>
        Stay in touch?
      </h3>
      <p className={s.sub}>Choose who you&apos;d like to see again.</p>
      <div className={s.card}>
        {photo && <span className={s.photo} style={{ backgroundImage: `url(${photo})` }} aria-hidden="true" />}
        <p className={s.note}>Chat opens only if you both say yes. Your choices stay private.</p>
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
                    {on ? "✓ Selected" : "Select"}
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
            Save my choices
          </button>
        </>
      )}
    </section>
  );
}
