import type { Viber } from "@/features/discover/types";

/**
 * Trip dates for the new Discover ("Vibers on your dates"; ARPIT chose it over Like/Pass, 2026-12-07).
 * Sample visitors get made-up dates, fixed per person and set around today so the demo always has
 * people to show; locals live here. The API returns real dates, for people who chose to show them.
 */
export type Stay = { kind: "local" } | { kind: "visiting"; from: Date; to: Date };

const day = 86_400_000;
const midnight = (d: Date) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function stayOf(v: Viber, today: Date): Stay {
  if (v.status === "local") return { kind: "local" };
  const h = hash(v.id);
  const from = new Date(midnight(today).getTime() + ((h % 14) - 4) * day);
  const to = new Date(from.getTime() + (3 + ((h >> 4) % 9)) * day);
  return { kind: "visiting", from, to };
}

/** parse "2026-12-07" as a local date */
export const parseDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** whole days two stays share, counting both ends; 0 when they miss each other */
export function overlapDays(a: { from: Date; to: Date }, b: { from: Date; to: Date }): number {
  const start = Math.max(midnight(a.from).getTime(), midnight(b.from).getTime());
  const end = Math.min(midnight(a.to).getTime(), midnight(b.to).getTime());
  return end < start ? 0 : Math.round((end - start) / day) + 1;
}

const short = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
export const rangeLabel = (r: { from: Date; to: Date }) => `${short(r.from)} to ${short(r.to)}`;
