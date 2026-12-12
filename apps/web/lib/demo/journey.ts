"use client";

import type { Reach } from "@/lib/demo/nearby";
import { useSyncExternalStore } from "react";
import type { Viber } from "@/features/discover/types";
import type { Stay } from "@/lib/demo/dates";
import { joinRule, type Gender, type Offender } from "@/lib/demo/trust";
import type { AreaId } from "@/lib/taxonomy";

/**
 * Demo state and sample data for the simplified Home (/home-v2): the Viber journey of dates, who is
 * here, a first small step, plans, places and flags. Kept in this browser under its own key, apart
 * from the main demo store, so the current Home is not touched. Dates and name stay in the main store
 * (`me`), because Discover already reads them there.
 */

/** sample Vibers who are men; everyone else in the sample roster is a woman (the plan rule needs one or the other) */
const men = new Set(["rohan-chauhan", "arjun-desai", "harish-negi", "kishan-chauhan", "narayan-joshi", "tashi", "kiran", "tenzin", "ari", "remy", "sonam", "vayu", "kabir-anand", "sahil", "nima-sherpa", "vik"]);
export const genderOf = (id: string): Gender => (men.has(id) ? "man" : "woman");

/** places that stay, eat or gather people; verified ones are under Vibers Connect */
export type Property = {
  id: string;
  name: string;
  kind: string;
  area: AreaId;
  verified: boolean;
  /** the property's page on Vibers Connect, once it has one; until then the link opens the Vibers Connect site */
  vcUrl?: string;
  /** how the place has handled flags, shown on verified places */
  record?: string;
};

export const properties: Property[] = [
  { id: "slow-pine", name: "The Slow Pine", kind: "Café", area: "old_manali", verified: true, record: "No flags yet." },
  { id: "drifters", name: "Drifters café", kind: "Café", area: "old_manali", verified: true, record: "2 flags this year. Staff reached the Viber in under 10 minutes both times; both settled." },
  { id: "pine-bunk", name: "Pine Bunk hostel", kind: "Hostel", area: "old_manali", verified: true, record: "1 flag this year, handled the same evening. The person was asked to leave." },
  { id: "harish-rooftop", name: "Harish's rooftop guesthouse", kind: "Guesthouse", area: "old_manali", verified: true, record: "No flags yet." },
  { id: "saanvi-orchard", name: "Saanvi's orchard homestay", kind: "Homestay", area: "naggar", verified: true, record: "No flags yet." },
  { id: "apple-barn", name: "The Apple Barn", kind: "Café", area: "vashisht", verified: true, record: "No flags yet." },
  { id: "pinewood-stage", name: "Pinewood stage", kind: "Venue", area: "old_manali", verified: true, record: "1 flag this year; the venue confirmed it and it was settled with an apology." },
  { id: "library-garden", name: "Library garden café", kind: "Café", area: "mall_road", verified: true, record: "No flags yet." },
  { id: "spring-house", name: "Vashisht Spring House", kind: "Homestay", area: "vashisht", verified: true, record: "No flags yet." },
  { id: "beas-camp", name: "Beas river camp", kind: "Camp", area: "aleo_prini", verified: true, record: "No flags yet." },
  { id: "snowline-camp", name: "Snowline camp, Solang", kind: "Camp", area: "solang", verified: true, record: "No flags yet." },
  { id: "cafe-1947", name: "Café 1947", kind: "Café", area: "old_manali", verified: false },
  { id: "german-bakery", name: "Vashisht German bakery", kind: "Café", area: "vashisht", verified: false },
  { id: "riverside-camp", name: "Riverside camp, Kasol road", kind: "Camp", area: "kullu_valley", verified: false },
];

/** where events can happen: Vibers Connect verified properties, all in Manali for now (ARPIT, 2026-12-09) */
export const eventVenues = () => properties.filter((p) => p.verified);

/** the place a plan's spot belongs to, when it is one of the listed properties */
export const propertyAt = (spot: string): Property | undefined => {
  const s = spot.toLowerCase();
  return properties.find((p) => s.includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(s));
};

export type Starter = { label: string; message: string };

const short = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/**
 * A first small step with someone: tiny, practical, easy to say yes to. Arriving on the same day
 * beats everything (the cab from the bus stand); then what you both like.
 */
export function starterFor(v: Viber, stay: Stay, mine: { from: Date; to: Date }, shared: string[]): Starter {
  if (stay.kind === "visiting" && sameDay(stay.from, mine.from))
    return { label: "Split the cab from the bus stand", message: `Hi! We both reach Manali on ${short(mine.from)}. Want to split the cab from the bus stand?` };
  if (stay.kind === "local") return { label: "Ask for one local tip", message: "Hi! I'm in Manali soon. What is one thing a visitor always misses?" };
  const has = (...ids: string[]) => shared.some((i) => ids.includes(i)) || v.interests.some((i) => ids.includes(i));
  if (has("cafe_hopping", "coffee_culture", "coworking", "workation")) return { label: "Share a café table", message: "Hi! Want to share a table at a café one morning while we're both here?" };
  if (has("day_hikes", "multi_day_treks", "forest_walks")) return { label: "Walk to Jogini falls together", message: "Hi! Thinking of the walk to Jogini falls. Want to go together?" };
  if (has("bonfire_nights", "live_music", "music_jamming", "open_mic")) return { label: "Go to a jam night together", message: "Hi! There's a jam night at Drifters café. Want to go together?" };
  if (has("sunrise_and_sunset", "photography")) return { label: "Catch one sunset together", message: "Hi! Want to catch the sunset at Hampta viewpoint one evening?" };
  return { label: "Share a plate of momos", message: "Hi! Momos at the Old Manali bridge one evening? The stall runs out by 9." };
}

/**
 * Ideas for the first message, shown in the chat once you're connected (ARPIT, 2026-12-09): the best
 * small step first, then a couple more from what you both like. Tapping one only fills the message box.
 */
export function chatIdeas(v: Viber, stay: Stay, mine: { from: Date; to: Date }, shared: string[]): Starter[] {
  const first = starterFor(v, stay, mine, shared);
  const more: Starter[] = [
    { label: "Share a café table", message: "Hi! Want to share a table at a café one morning while we're both here?" },
    { label: "Catch one sunset", message: "Hi! Want to catch the sunset at Hampta viewpoint one evening?" },
    { label: "Ask for one tip", message: `Hi ${v.name.split(" ")[0]}! What's one place in Manali you'd never skip?` },
  ];
  return [first, ...more.filter((m) => m.message !== first.message)].slice(0, 3);
}

/** people asking to join my plan, in the demo */
export const sampleAskers = ["lena-fischer", "tenzin", "freya-lindqvist", "arjun-desai"];

export type HostReview = { stars: 1 | 2 | 3 | 4 | 5; text: string; at: number; eventTitle: string };

export type RaisedFlag = { id: string; placeId: string; offender: Offender; viberId?: string; note: string; at: number };

type Stored = {
  version: 1;
  gender: Gender | null;
  /** my "I approve who joins" switch; null follows the default for who I am */
  approveJoins: boolean | null;
  /** plans I asked to join, waiting for the host */
  asked: string[];
  /** people I approved, per plan of mine */
  approved: Record<string, string[]>;
  /** first steps I sent, per Viber */
  starters: Record<string, string>;
  flags: RaisedFlag[];
  /** reviews I left as a host after my events, per event, per Viber (ARPIT, 2026-12-09) */
  reviews: Record<string, Record<string, HostReview>>;
  /** plans near me (rings may be "any", anywhere): alerts on, how many rings of hexagons, and a hexagon from my phone if I shared one */
  nearby: { on: boolean; rings: Reach; cell: string | null };
  /** my age check (ARPIT, 2026-12-12): the birth date an official ID gave, how, and when. Never the document itself */
  ageCheck: AgeCheck | null;
};

/** DigiLocker (Aadhaar, for India) or a passport/ID scan with a selfie (for visitors from abroad) */
export type AgeMethod = "digilocker" | "id";
export type AgeCheck = { dob: string; method: AgeMethod; at: number };
const KEY = "vibers.journey.v1";
const fresh = (): Stored => ({ version: 1, gender: null, approveJoins: null, asked: [], approved: {}, starters: {}, flags: [], reviews: {}, nearby: { on: true, rings: 2, cell: null }, ageCheck: null });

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
export function useJourney(): Stored {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => (load(), stored),
    () => server,
  );
}

export const journeyActions = {
  /** picking who you are puts the switch back to that choice's default */
  setGender(g: Gender) {
    set((s) => ({ ...s, gender: g, approveJoins: null }));
  },
  setApproveJoins(on: boolean) {
    set((s) => ({ ...s, approveJoins: on }));
  },
  ask(planId: string) {
    set((s) => ({ ...s, asked: s.asked.includes(planId) ? s.asked : [...s.asked, planId] }));
  },
  clearAsk(planId: string) {
    set((s) => ({ ...s, asked: s.asked.filter((x) => x !== planId) }));
  },
  approve(planId: string, viberId: string) {
    set((s) => ({ ...s, approved: { ...s.approved, [planId]: [...new Set([...(s.approved[planId] ?? []), viberId])] } }));
  },
  review(eventId: string, viberId: string, r: HostReview) {
    set((s) => ({ ...s, reviews: { ...s.reviews, [eventId]: { ...(s.reviews[eventId] ?? {}), [viberId]: r } } }));
  },
  sendStarter(viberId: string, message: string) {
    set((s) => ({ ...s, starters: { ...s.starters, [viberId]: message } }));
  },
  raise(f: Omit<RaisedFlag, "id" | "at">) {
    const flag = { ...f, id: `f-${Date.now().toString(36)}`, at: Date.now() };
    set((s) => ({ ...s, flags: [flag, ...s.flags] }));
    return flag;
  },
  setNearby(patch: Partial<Stored["nearby"]>) {
    set((s) => ({ ...s, nearby: { ...s.nearby, ...patch } }));
  },
  /** in the demo the birth date is typed; the real check (M1) reads it from DigiLocker or the ID vendor */
  verifyAge(dob: string, method: AgeMethod) {
    set((s) => ({ ...s, ageCheck: { dob, method, at: Date.now() } }));
  },
  clearAgeCheck() {
    set((s) => ({ ...s, ageCheck: null }));
  },
  reset() {
    set(() => fresh());
  },
};

/** whether my plans need my approval */
export const iApprove = (s: { gender: Gender | null; approveJoins: boolean | null }) => joinRule(s.gender ?? "unsaid", s.approveJoins) === "approve";
