"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

/**
 * Today in the club (/preview/daily, 2026-12-19). ARPIT asked for ideas taken from apps with the best
 * user flows, made our own, that give a Viber a reason to open the club every day while keeping it
 * simple. Three daily things sit at the top of Your vibe: today's pick (one Viber a day, revealed with
 * a tap, after Hinge's daily pick and Timeleft's reveal), a question of the day (a one-tap daily ritual),
 * and the trip countdown with your days in a row (after Duolingo's streak and Airbnb's trip card).
 * Saying hi about one shared interest comes from Hinge's "like one thing". All of it is on only where
 * DailyContext is true, so /home and /preview do not change.
 */
export const DailyContext = createContext(false);
export const useDaily = () => useContext(DailyContext);

/** what this browser remembers about the daily things; the API keeps this per Viber later */
export type DailyState = {
  /** days the club was opened, as local "YYYY-MM-DD" */
  visits: string[];
  /** day → the pick that was revealed that day */
  revealed: Record<string, string>;
  /** day → the answer to that day's question (0 or 1) */
  answers: Record<string, 0 | 1>;
  /** Viber id → the interest you said hi about */
  saidHi: Record<string, string>;
  /** plan id → how it went, from the check-in after a plan ends */
  checkins: Record<string, "good" | "off">;
};

const KEY = "vibers.daily.v1";
const blank = (): DailyState => ({ visits: [], revealed: {}, answers: {}, saidHi: {}, checkins: {} });
let state: DailyState = blank();
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...blank(), ...(JSON.parse(raw) as Partial<DailyState>) };
  } catch {
    /* blocked or corrupt storage: start fresh */
  }
}

function set(fn: (s: DailyState) => DailyState) {
  load();
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage blocked: it lasts until reload */
  }
  listeners.forEach((l) => l());
}

const server = blank();
export function useDailyState(): DailyState {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => {
      load();
      return state;
    },
    () => server,
  );
}

export const daily = {
  visit(day: string) {
    load();
    if (state.visits.includes(day)) return;
    set((s) => ({ ...s, visits: [...s.visits, day].slice(-60) }));
  },
  reveal(day: string, id: string) {
    set((s) => ({ ...s, revealed: { ...s.revealed, [day]: id } }));
  },
  answer(day: string, a: 0 | 1) {
    set((s) => ({ ...s, answers: { ...s.answers, [day]: a } }));
  },
  checkin(planId: string, how: "good" | "off") {
    set((s) => ({ ...s, checkins: { ...s.checkins, [planId]: how } }));
  },
  sayHi(id: string, interest: string) {
    set((s) => ({ ...s, saidHi: { ...s.saidHi, [id]: interest } }));
  },
};

/** a stable number from a string, so each day gets its own pick and question */
export function seed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** local "YYYY-MM-DD" for a time */
export const dayOf = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** days in a row the club was opened, ending today */
export function streak(visits: string[], today: number): number {
  const have = new Set(visits);
  let n = 0;
  for (let t = today; have.has(dayOf(t)); t -= 86_400_000) n++;
  return n;
}

/** one light either-or question a day, with a quip for each side; everyone gets the same one */
export const questions: [string, string, string, string][] = [
  ["Sunrise hike", "Slow café morning", "Alarm at 5. Respect.", "Sleep is self-care. We get it."],
  ["Bonfire with strangers", "Stargazing in silence", "Strangers now, storytellers by midnight.", "Main character, quietly."],
  ["Maggi at a dhaba", "Wood-fired pizza", "The mountains approve.", "Bold choice at this altitude."],
  ["Snow day", "River day", "Gloves on, dignity optional.", "Cold feet, warm heart."],
  ["Plan everything", "Wing it", "Spreadsheet traveller. Iconic.", "Chaos, but make it scenic."],
  ["Window seat, eyes open", "Sleep the whole ride", "You'll count every hairpin bend.", "Wake me up in Manali."],
  ["Café hopping", "Trail hopping", "Caffeine is a personality.", "Calves of steel, loading."],
  ["Live music night", "Board games and chai", "Front row, off-key, happy.", "Ludo ends friendships. Bring it."],
  ["Early to bed", "Last one at the fire", "Sunrise club, founding member.", "Someone has to guard the embers."],
  ["Hostel dorm", "Homestay with a view", "Bunk-bed friendships hit different.", "Aunty's parathas win. Always."],
];

/** one line per kind of plan, for its story */
export const storyLine: Record<string, string> = {
  cafe: "Laptops welcome. Small talk compulsory.",
  hike: "Legs will complain. The view will apologise.",
  sunset: "Golden hour. Zero filters needed.",
  jam: "Can't sing? Perfect. Neither can they.",
  food: "Momos don't eat themselves.",
  other: "Vague plan. Strong vibes.",
};

/** a picture for each kind of plan (ARPIT's chapter posters) */
// fresh photos per kind of plan, not the chapter clips again (ARPIT, 2026-12-20)
export const storyPoster: Record<string, string> = {
  cafe: "/phone/photos/kind-cafe.webp",
  hike: "/phone/photos/kind-hike.webp",
  sunset: "/phone/photos/kind-sunset.webp",
  jam: "/phone/photos/kind-jam.webp",
  food: "/phone/photos/kind-food.webp",
  other: "/phone/photos/kind-other.webp",
};
/** sample plans of the same kind get their own photo, so no two in a list look the same */
const planOwn: Record<string, string> = {
  "p-momos": "/phone/photos/p-momos.webp",
  "p-breakfast": "/phone/photos/p-breakfast.webp",
  "p-solang": "/phone/photos/p-solang.webp",
  "p-coffee": "/phone/photos/p-coffee.webp",
  "p-thali": "/phone/photos/p-thali.webp",
  "p-laptops": "/phone/photos/p-laptops.webp",
  "p-openmic": "/phone/photos/p-openmic.webp",
  "p-games": "/phone/photos/p-games.webp",
  "p-stars": "/phone/photos/p-stars.webp",
  "p-pancakes": "/phone/photos/p-pancakes.webp",
  "p-lake": "/phone/photos/p-lake.webp",
  "p-quiz": "/phone/photos/p-quiz.webp",
};
export const planPhoto = (p: { id: string; kind: string }) => planOwn[p.id] ?? storyPoster[p.kind] ?? storyPoster.other;
