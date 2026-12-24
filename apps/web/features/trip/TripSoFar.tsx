"use client";

import { trip } from "@/features/phone/trip";
import { openGroupChat } from "@/features/phone/chatDoor";
import { usePlaceFirst } from "@/features/placefirst/PlaceFirst";
import { areaLabel } from "@/features/placefirst/areas";
import { useTripFacts } from "@/features/placefirst/facts";
import { OPEN_TAB } from "@/features/home/tabs/sections";
import { useDemo } from "@/lib/demo/store";
import { allPlans, isIn, usePlansState } from "@/lib/demo/plans";
import { useToday } from "@/lib/demo/useToday";

const moodLine = { "": "No dates yet. No pressure.", here: "Here now. Dates whenever.", soon: "Going soon. Dates whenever.", dreaming: "Just dreaming. Following it." };
const short = (d: string) => new Date(`${d}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/**
 * Step 9 (ARPIT, 2026-12-24, "your trip looks empty and incomplete"): what the club knows about your trip so far,
 * one hairline row each, every row with its next move. Only what the Viber gave us (the "no conflicts" rule).
 */
export function TripSoFar() {
  const facts = useTripFacts();
  const pf = usePlaceFirst();
  const me = useDemo((d) => d.me);
  const s = usePlansState();
  const today = useToday();
  const now = today?.getTime() ?? 0;
  const mine = now ? allPlans(s, now).filter((p) => isIn(s, p) && p.startsAt + 3 * 3600e3 > now) : [];
  const open = (tab: string) => dispatchEvent(new CustomEvent(OPEN_TAB, { detail: tab }));
  const dates = () => (pf ? pf.askDates("bar") : document.querySelector<HTMLInputElement>("#trip-from")?.showPicker?.());
  const inGroup = facts.hasDates || mine.length > 0;

  const rows: { k: string; v: string; act: string; on: () => void }[] = [
    {
      k: "Where",
      v: facts.looking ? "Nowhere yet" : `${facts.where}${facts.area ? `, ${areaLabel(facts.area)}` : ", all of it"}`,
      act: facts.looking ? "Pick a place" : "Change",
      on: () => trip.change(),
    },
    {
      k: "When",
      v: facts.hasDates ? `${short(me.dateFrom)} to ${short(me.dateTo || me.dateFrom)}` : moodLine[pf?.mood ?? ""],
      act: facts.hasDates ? "Change" : "Add dates",
      on: dates,
    },
    {
      k: "Plans",
      v: mine.length === 0 ? "None yet. The bonfire won't join itself." : mine.map((p) => p.title).slice(0, 2).join(" · ") + (mine.length > 2 ? ` +${mine.length - 2}` : ""),
      act: mine.length === 0 ? "Find one" : "See plans",
      on: () => open("plans"),
    },
    {
      k: "Group chat",
      v: inGroup ? `In the ${facts.where || "club"} group` : "Opens once you add dates",
      act: inGroup ? "Open" : "Join",
      on: () => (inGroup ? openGroupChat() : dates()),
    },
  ];

  return (
    <section aria-labelledby="trip-so-far" className="md:col-span-3">
      <h3 id="trip-so-far" className="kicker">
        Your trip so far
      </h3>
      <dl className="mt-3 border-t border-ink">
        {rows.map((r) => (
          <div key={r.k} className="grid grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-line2 py-3">
            <dt className="text-sm text-ink2">{r.k}</dt>
            <dd className="min-w-0 font-semibold leading-snug">{r.v}</dd>
            <dd>
              <button type="button" className="link text-sm font-semibold whitespace-nowrap" onClick={r.on}>
                {r.act}
              </button>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
