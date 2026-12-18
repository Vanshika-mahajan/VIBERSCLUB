"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useDemo } from "@/lib/demo/store";
import { vibers as sampleVibers } from "@/lib/demo/people";
import { allPlans, planStatus, spotsLeft, usePlansState, type Plan } from "@/lib/demo/plans";

/**
 * Live club (/preview, ARPIT picked it on 2026-12-19): the club feels alive. Sample Vibers join sample
 * plans every few seconds, so spots tick down and "your people just joined" lines arrive. This is a
 * stand-in for the API's live feed (server-sent events later); nothing here is stored.
 */

export type LiveJoin = { id: string; who: string; planId: string; at: number; friend: boolean };

type State = { extra: Record<string, string[]>; feed: LiveJoin[] };
let state: State = { extra: {}, feed: [] };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const read = () => state;
const empty: State = { extra: {}, feed: [] };

/** the time, ticking every 20 seconds on the client (0 while prerendering) */
let clock = 0;
const clockListeners = new Set<() => void>();
let clockTimer: ReturnType<typeof setInterval> | undefined;
function subscribeClock(l: () => void) {
  clockListeners.add(l);
  if (!clockTimer)
    clockTimer = setInterval(() => {
      clock = Date.now();
      clockListeners.forEach((x) => x());
    }, 20_000);
  return () => {
    clockListeners.delete(l);
    if (!clockListeners.size) {
      clearInterval(clockTimer);
      clockTimer = undefined;
    }
  };
}
export function useNow(): number {
  return useSyncExternalStore(
    subscribeClock,
    () => (clock ||= Date.now()),
    () => 0,
  );
}

/** sample Vibers who joined a plan since the page opened (they count against its spots) */
export function useLive() {
  return useSyncExternalStore(subscribe, read, () => empty);
}

/** spots left, counting the live joins too; never below one, so there is always a seat for you */
export function liveSpotsLeft(left: number, extra: string[] | undefined) {
  if (left <= 0) return 0;
  return Math.max(1, left - (extra?.length ?? 0));
}

function push(j: LiveJoin) {
  state = {
    extra: { ...state.extra, [j.planId]: [...(state.extra[j.planId] ?? []), j.who] },
    feed: [j, ...state.feed].slice(0, 12),
  };
  emit();
}

/** plans you could still join today: happening now, or starting in the next 12 hours, soonest first */
export function useSoonPlans(): { plans: Plan[]; now: number } {
  const s = usePlansState();
  const now = useNow();
  const plans = useMemo(
    () =>
      now
        ? allPlans(s, now)
            .filter((p) => p.hostId !== "me" && planStatus(p, now) !== "ended" && p.startsAt - now < 12 * 3_600_000)
            .sort((a, b) => a.startsAt - b.startsAt)
        : [],
    [s, now],
  );
  return { plans, now };
}

/**
 * Runs the simulated live feed while mounted: a few joins by your connections first (a few minutes
 * ago), then a new join every 6 to 11 seconds. Only one runner at a time.
 */
let runners = 0;
export function useLiveRunner() {
  const { plans } = useSoonPlans();
  const s = usePlansState();
  const connections = useDemo((d) => d.connections);
  const friends = useMemo(() => Object.entries(connections).filter(([, c]) => c === "connected").map(([id]) => id), [connections]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    runners++;
    if (runners > 1) return () => void runners--;
    let timer: ReturnType<typeof setTimeout>;
    const loop = () => {
      timer = setTimeout(() => {
        setTick((t) => t + 1);
        loop();
      }, 6000 + Math.random() * 5000);
    };
    loop();
    return () => {
      runners--;
      clearTimeout(timer);
    };
  }, []);

  // the first lines: your people, a little while ago
  useEffect(() => {
    if (state.feed.length || !plans.length) return;
    const now = Date.now();
    friends.slice(0, 2).forEach((who, i) => {
      const p = plans[(i * 2) % plans.length];
      if (p.goingIds.includes(who) || p.hostId === who) return;
      push({ id: `seed-${who}`, who, planId: p.id, at: now - (4 + i * 9) * 60_000, friend: true });
    });
  }, [plans, friends]);

  // each tick, a sample Viber joins a plan with room left
  useEffect(() => {
    if (!tick || !plans.length) return;
    const open = plans.filter((p) => liveSpotsLeft(spotsLeft(s, p), state.extra[p.id]) > 1);
    if (!open.length) return;
    const p = open[Math.floor(Math.random() * open.length)];
    const taken = new Set([p.hostId, ...p.goingIds, ...(state.extra[p.id] ?? [])]);
    const friend = Math.random() < 0.3 ? friends.find((f) => !taken.has(f)) : undefined;
    const pool = sampleVibers.filter((v) => !taken.has(v.id));
    const who = friend ?? pool[Math.floor(Math.random() * pool.length)]?.id;
    if (!who) return;
    push({ id: `${p.id}-${who}-${tick}`, who, planId: p.id, at: Date.now(), friend: Boolean(friend) });
  }, [tick, plans, s, friends]);
}

/** "just now", "3 min ago" (live lines only go back an hour) */
export function agoShort(at: number, now: number) {
  const min = Math.max(0, Math.round((now - at) / 60_000));
  return min < 1 ? "just now" : `${min} min ago`;
}

/** "Starts in 25 min", "Starts in 2 h", or "On now" */
export function startsIn(p: Plan, now: number) {
  if (planStatus(p, now) === "now") return "On now";
  const min = Math.round((p.startsAt - now) / 60_000);
  if (min < 60) return `Starts in ${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `Starts in ${h} h${m >= 10 ? ` ${m} min` : ""}`;
}
