"use client";

import { useSyncExternalStore } from "react";
import { areas, type AreaId } from "@/lib/taxonomy";
import { dateGate } from "./dateGate";

/**
 * Quick plans (the vision's heart, "plans over profiles"): any Viber posts a small plan in about
 * 20 seconds (what, where, when, spots). Others tap Join and a group chat opens for just those
 * people; it closes on its own when the plan ends. Demo only: kept in this browser under its own
 * key, apart from the main demo store. The API makes this real in the plans milestone.
 */
export type PlanKind = "cafe" | "hike" | "sunset" | "jam" | "food" | "other";

export const planKinds: { id: PlanKind; label: string; title: (spot: string) => string }[] = [
  { id: "cafe", label: "Café", title: (s) => `Coffee at ${s}` },
  { id: "hike", label: "Hike", title: (s) => `Hike to ${s}` },
  { id: "sunset", label: "Sunset", title: (s) => `Sunset at ${s}` },
  { id: "jam", label: "Jam session", title: (s) => `Jam session at ${s}` },
  { id: "food", label: "Food", title: (s) => `Food at ${s}` },
  { id: "other", label: "Other", title: (s) => s },
];
export const kindLabel = (k: PlanKind) => planKinds.find((p) => p.id === k)!.label;

export type Plan = {
  id: string;
  kind: PlanKind;
  title: string;
  area: AreaId;
  /** a named public spot, never anyone's live location */
  spot: string;
  /** a town or city outside Manali (ARPIT, 2026-12-09: plans can be anywhere); `area` is then unused */
  place?: string;
  /** start, ms since epoch (sample plans are set relative to when the page opens) */
  startsAt: number;
  durationHours: number;
  /** total people including the host */
  spots: number;
  hostId: string;
  /** sample Vibers already in (not counting the host or me) */
  goingIds: string[];
  sample: boolean;
};

export type PlanMessage = { id: string; from: string; text: string };

type SeedPlan = Omit<Plan, "startsAt"> & { time: string; day?: number; chat: [from: string, text: string][] };

/** sample plans at real clock times; a plan of today that is already over rolls to tomorrow, so the demo looks alive at any hour */
const seeds: SeedPlan[] = [
  {
    id: "p-sunset-hampta", kind: "sunset", title: "Sunset at Hampta viewpoint", area: "old_manali", spot: "Hampta viewpoint",
    time: "17:30", durationHours: 2, spots: 5, hostId: "lena-fischer", goingIds: [], sample: true,
    chat: [["lena-fischer", "Meeting at the bottom of the steps, I'll have a yellow tote."]],
  },
  {
    id: "p-momos", kind: "food", title: "Momos at the bridge stall", area: "old_manali", spot: "Old Manali bridge",
    time: "20:00", durationHours: 1.5, spots: 6, hostId: "tenzin", goingIds: ["kavya-anand", "sahil"], sample: true,
    chat: [["tenzin", "Best ones run out by 9, so 8 sharp!"], ["kavya-anand", "Coming from Vashisht, might be 10 min late"]],
  },
  {
    id: "p-jam", kind: "jam", title: "Jam session at Drifters café", area: "old_manali", spot: "Drifters café",
    time: "21:00", durationHours: 3, spots: 8, hostId: "noa-levi", goingIds: ["pema", "kabir-anand", "rina-thapa"], sample: true,
    chat: [["noa-levi", "I've got a guitar and a cajón. Bring anything that makes a sound."]],
  },
  {
    id: "p-jogini", kind: "hike", title: "Hike to Jogini waterfall", area: "vashisht", spot: "Vashisht temple square",
    time: "09:00", day: 1, durationHours: 4, spots: 4, hostId: "jiya-kohli", goingIds: [], sample: true,
    chat: [["jiya-kohli", "Easy pace, chai at the top. Good shoes, it's slippery near the falls."]],
  },
  {
    id: "p-coffee", kind: "cafe", title: "Coffee and work at Café 1947", area: "old_manali", spot: "Café 1947",
    time: "11:00", day: 1, durationHours: 3, spots: 3, hostId: "meera-kapoor", goingIds: ["freya-lindqvist", "harish-negi"], sample: true,
    chat: [["meera-kapoor", "Wifi is decent, I'll grab the corner table."]],
  },
  {
    id: "p-solang", kind: "other", title: "Shared cab to Solang", area: "solang", spot: "Mall Road taxi stand",
    time: "10:00", day: 1, durationHours: 5, spots: 4, hostId: "sahil", goingIds: ["noor"], sample: true,
    chat: [["sahil", "₹1,800 for the cab, so about ₹450 each with four of us."]],
  },
  {
    id: "p-breakfast", kind: "food", title: "Breakfast at the German bakery", area: "vashisht", spot: "Vashisht German bakery",
    time: "09:30", day: -1, durationHours: 1.5, spots: 4, hostId: "pema", goingIds: ["tashi"], sample: true,
    chat: [["pema", "Grabbed a table outside!"], ["me", "On my way, 5 minutes"], ["tashi", "That was lovely, same time tomorrow?"]],
  },
  // more sample plans, so Quick plans shows a fuller day (ARPIT, 2026-12-21)
  {
    id: "p-thali", kind: "food", title: "Himachali thali lunch", area: "vashisht", spot: "Vashisht dhaba lane",
    time: "13:00", durationHours: 1.5, spots: 5, hostId: "zoya-khan", goingIds: ["aditya-verma"], sample: true,
    chat: [["zoya-khan", "Order the siddu. Trust me, and also my column."]],
  },
  {
    id: "p-laptops", kind: "cafe", title: "Laptops and chai at The Slow Pine", area: "old_manali", spot: "The Slow Pine",
    time: "14:00", durationHours: 3, spots: 5, hostId: "ananya-rao", goingIds: ["ishaan-malhotra", "naina-kapoor"], sample: true,
    chat: [["ananya-rao", "Big table by the window. Silent hour, then we talk."]],
  },
  {
    id: "p-openmic", kind: "jam", title: "Open mic warm-up", area: "old_manali", spot: "Drifters café",
    time: "19:30", durationHours: 2, spots: 8, hostId: "amara-okafor", goingIds: ["kwame-mensah", "sahil"], sample: true,
    chat: [["amara-okafor", "Two songs each. Kwame promised one clean joke."], ["kwame-mensah", "I promised nothing."]],
  },
  {
    id: "p-games", kind: "other", title: "Board games by the fire", area: "old_manali", spot: "Harish's rooftop guesthouse",
    time: "20:30", durationHours: 2.5, spots: 6, hostId: "ishaan-malhotra", goingIds: ["mei-lin"], sample: true,
    chat: [["ishaan-malhotra", "Bringing Codenames and a dangerous amount of competitiveness."]],
  },
  {
    id: "p-stars", kind: "other", title: "Stargazing at the meadow", area: "solang", spot: "Solang meadows",
    time: "22:00", durationHours: 2, spots: 6, hostId: "elias-berg", goingIds: ["arya"], sample: true,
    chat: [["elias-berg", "Clear sky tonight. Thermos of chai is on me, blankets are on you."]],
  },
  {
    id: "p-pancakes", kind: "food", title: "Pancake breakfast", area: "old_manali", spot: "Pine Bunk hostel",
    time: "08:30", day: 1, durationHours: 1.5, spots: 4, hostId: "riya-sharma", goingIds: ["ananya-rao"], sample: true,
    chat: [["riya-sharma", "Banana and honey. The hostel cook said yes, so it's happening."]],
  },
  {
    id: "p-lake", kind: "hike", title: "Morning walk on the Lamadugh trail", area: "old_manali", spot: "Lamadugh trail start",
    time: "07:30", day: 1, durationHours: 4, spots: 5, hostId: "dev-bhatia", goingIds: ["sofia-mendes", "elias-berg"], sample: true,
    chat: [["dev-bhatia", "Steady pace. Carry water, there's none on the way."]],
  },
  {
    id: "p-quiz", kind: "other", title: "Pub quiz on Mall Road", area: "mall_road", spot: "Mall Road",
    time: "21:00", day: 1, durationHours: 2, spots: 6, hostId: "kwame-mensah", goingIds: ["luca-romano"], sample: true,
    chat: [["kwame-mensah", "Team name ideas welcome. Ours is currently 'Altitude Sickness'."]],
  },
];

type Stored = { version: 1; created: Plan[]; joined: string[]; left: string[]; messages: Record<string, PlanMessage[]> };
const KEY = "vibers.plans.v1";
const fresh = (): Stored => ({ version: 1, created: [], joined: ["p-breakfast"], left: [], messages: {} });

let stored: Stored = fresh();
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Stored;
      if (p.version === 1) stored = { ...fresh(), ...p };
    }
  } catch {
    /* blocked or corrupt storage: start fresh */
  }
}
function set(fn: (s: Stored) => Stored) {
  load();
  stored = fn(stored);
  try {
    localStorage.setItem(KEY, JSON.stringify(stored));
  } catch {
    /* the demo then lasts until reload */
  }
  listeners.forEach((l) => l());
}
const server = fresh();
export function usePlansState(): Stored {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => (load(), stored),
    () => server,
  );
}

/**
 * Sample plans in other places, shown only to someone with no place picked (place-first demo,
 * ARPIT, 2026-12-22: discover what's up everywhere first). Everyone else sees the list above, unchanged.
 */
const elsewhere: SeedPlan[] = [
  {
    id: "x-arambol-drum", kind: "jam", title: "Drum circle at sunset", area: "old_manali", place: "Arambol, Goa", spot: "Arambol beach, north end",
    time: "17:45", durationHours: 2, spots: 10, hostId: "noa-levi", goingIds: ["kavya-anand", "sahil", "pema"], sample: true,
    chat: [["noa-levi", "Bring anything you can hit. Rhythm optional."]],
  },
  {
    id: "x-arambol-lake", kind: "hike", title: "Walk to Sweet Water Lake", area: "old_manali", place: "Arambol, Goa", spot: "Arambol cliff steps",
    time: "08:00", day: 1, durationHours: 3, spots: 6, hostId: "jiya-kohli", goingIds: ["meera-kapoor"], sample: true,
    chat: [["jiya-kohli", "Early, before the sun gets opinions."]],
  },
  {
    id: "x-kasol-trail", kind: "hike", title: "Chalal trail and riverside chai", area: "old_manali", place: "Kasol", spot: "Kasol bridge",
    time: "10:30", day: 1, durationHours: 3, spots: 5, hostId: "tenzin", goingIds: ["tashi", "noor"], sample: true,
    chat: [["tenzin", "Flat walk, loud river, very good chai."]],
  },
  {
    id: "x-kasol-cafe", kind: "cafe", title: "Slow breakfast at a riverside café", area: "old_manali", place: "Kasol", spot: "Evergreen café",
    time: "09:30", day: 1, durationHours: 2, spots: 4, hostId: "ananya-rao", goingIds: ["freya-lindqvist", "harish-negi"], sample: true,
    chat: [["ananya-rao", "Shakshuka for the table. Arguments about hiking for later."]],
  },
  {
    id: "x-rishikesh-aarti", kind: "other", title: "Ganga aarti, then momos", area: "old_manali", place: "Rishikesh", spot: "Triveni Ghat",
    time: "18:00", durationHours: 2, spots: 6, hostId: "zoya-khan", goingIds: ["aditya-verma"], sample: true,
    chat: [["zoya-khan", "Get there by 5:45 for a step to sit on."]],
  },
  {
    id: "x-hampi-boulder", kind: "sunset", title: "Sunset from Hemakuta hill", area: "old_manali", place: "Hampi", spot: "Hemakuta hill steps",
    time: "17:30", day: 1, durationHours: 1.5, spots: 6, hostId: "elias-berg", goingIds: ["arya"], sample: true,
    chat: [["elias-berg", "Flip-flops are a bad idea. Ask me how I know."]],
  },
];

const OTHER_PLACES_OPEN = false;

/** every plan, newest first, with sample plans placed around `now`; `everywhere` adds other places' plans */
export function allPlans(s: Stored, now: number, everywhere = false): Plan[] {
  // Manali first (ARPIT, 2026-12-24): other places' plans wait until those places open
  const sample = (everywhere && OTHER_PLACES_OPEN ? [...seeds, ...elsewhere] : seeds).map((seed): Plan => {
    const { time, day = 0, chat, ...p } = seed;
    void chat;
    let startsAt = startOf({ day, time }, now);
    if (day === 0 && startsAt + p.durationHours * 3_600_000 < now) startsAt = startOf({ day: 1, time }, now);
    return { ...p, startsAt };
  });
  return [...s.created, ...sample];
}

export function seedChat(id: string): PlanMessage[] {
  const seed = seeds.find((p) => p.id === id) ?? elsewhere.find((p) => p.id === id);
  return (seed?.chat ?? []).map(([from, text], i) => ({ id: `${id}-${i}`, from, text }));
}

export const chatFor = (s: Stored, id: string) => [...seedChat(id), ...(s.messages[id] ?? [])];

export const isIn = (s: Stored, p: Plan) => p.hostId === "me" || (s.joined.includes(p.id) && !s.left.includes(p.id));
/** people in the plan, counting the host, the sample Vibers and me */
export const peopleIn = (s: Stored, p: Plan) => 1 + p.goingIds.length + (p.hostId !== "me" && isIn(s, p) ? 1 : 0);
export const spotsLeft = (s: Stored, p: Plan) => Math.max(0, p.spots - peopleIn(s, p));

export type PlanStatus = "upcoming" | "now" | "ended";
export function planStatus(p: Plan, now: number): PlanStatus {
  if (now < p.startsAt) return "upcoming";
  return now < p.startsAt + p.durationHours * 3_600_000 ? "now" : "ended";
}

/** "Today, 5:30 PM" or "Tomorrow, 9:00 AM" */
export function whenLabel(startsAt: number, now: number): string {
  const d = new Date(startsAt);
  const day0 = new Date(now);
  day0.setHours(0, 0, 0, 0);
  const days = Math.floor((d.getTime() - day0.getTime()) / 86_400_000);
  const day = days === 0 ? "Today" : days === 1 ? "Tomorrow" : days === -1 ? "Yesterday" : d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  return `${day}, ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
}

export type NewPlan = { kind: PlanKind; custom: string; area: AreaId; place?: string; spot: string; day: 0 | 1; time: string; spots: number };
export type PlanErrors = Partial<Record<"custom" | "place" | "spot" | "time" | "spots", string>>;

/** where a plan is, in words: the Manali area, or the town it is in */
export const placeLabel = (p: Pick<Plan, "area" | "place">) => p.place ?? areas[p.area].label;

/** the rules the API will apply: a named spot, a time that has not passed, 2 to 12 people */
export function validatePlan(f: NewPlan, now: number): PlanErrors {
  const e: PlanErrors = {};
  if (f.kind === "other" && f.custom.trim().length < 3) e.custom = "Say what the plan is, like “Momos at 8”.";
  if (f.place !== undefined && f.place.trim().length < 2) e.place = "Name the town or city, like Kasol or Delhi.";
  if (f.spot.trim().length < 3) e.spot = "Name a public spot, like a café or a viewpoint.";
  if (!/^\d{2}:\d{2}$/.test(f.time)) e.time = "Pick a time.";
  else if (startOf(f, now) < now - 15 * 60_000) e.time = "That time has passed today. Pick a later one, or tomorrow.";
  if (!Number.isInteger(f.spots) || f.spots < 2 || f.spots > 12) e.spots = "Between 2 and 12 people.";
  return e;
}

export function startOf(f: { day: number; time: string }, now: number): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + f.day);
  const [h, m] = f.time.split(":").map(Number);
  d.setHours(h, m);
  return d.getTime();
}

export function buildPlan(f: NewPlan, now: number, id = `my-${now.toString(36)}`): Plan {
  const spot = f.spot.trim();
  const title = f.kind === "other" ? f.custom.trim() : planKinds.find((k) => k.id === f.kind)!.title(spot);
  const place = f.place?.trim() || undefined;
  return { id, kind: f.kind, title, area: f.area, ...(place ? { place } : {}), spot, startsAt: startOf(f, now), durationHours: f.kind === "hike" ? 4 : 2, spots: f.spots, hostId: "me", goingIds: [], sample: false };
}

export const planActions = {
  create(p: Plan) {
    set((s) => ({ ...s, created: [p, ...s.created] }));
  },
  join(id: string) {
    load();
    const p = allPlans(stored, Date.now(), true).find((x) => x.id === id);
    if (p) dateGate.fill?.(new Date(p.startsAt), p.title, p.place ?? "Manali");
    set((s) => ({ ...s, joined: s.joined.includes(id) ? s.joined : [...s.joined, id], left: s.left.filter((x) => x !== id) }));
  },
  leave(id: string) {
    set((s) => ({ ...s, left: s.left.includes(id) ? s.left : [...s.left, id] }));
  },
  /** only people in the plan, and only until it ends */
  send(p: Plan, text: string, now: number): boolean {
    load();
    const clean = text.trim().slice(0, 1000);
    if (!clean || !isIn(stored, p) || planStatus(p, now) === "ended") return false;
    set((s) => ({ ...s, messages: { ...s.messages, [p.id]: [...(s.messages[p.id] ?? []), { id: crypto.randomUUID(), from: "me", text: clean }] } }));
    return true;
  },
  reset() {
    set(() => fresh());
  },
};
