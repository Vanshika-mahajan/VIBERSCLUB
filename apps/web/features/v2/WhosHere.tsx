"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Cover, SampleBadge } from "@/components/ui";
import type { Viber } from "@/features/discover/types";
import { overlapDays, parseDay, rangeLabel, stayOf, type Stay } from "@/lib/demo/dates";
import { journeyActions, starterFor, useJourney, type Starter } from "@/lib/demo/journey";
import { firstName, vibers } from "@/lib/demo/people";
import { actions, useDemo } from "@/lib/demo/store";
import { useToday } from "@/lib/demo/useToday";
import { areas, interestById } from "@/lib/taxonomy";
import { NextStep, StepHead } from "./bits";

type Row = { v: Viber; stay: Stay; overlap: number; shared: string[]; starter: Starter };

/** same-day arrivals first (the cab from the bus stand), then other travellers, then locals */
const rank = (r: Row) => (r.starter.label.startsWith("Split the cab") ? 2 : r.stay.kind === "visiting" ? 1 : 0);

/** the range I am here, from the main store, or the next week while it is not set */
export function useMyRange() {
  const today = useToday();
  const me = useDemo((s) => s.me);
  return useMemo(() => {
    if (!today) return null;
    const from = me.dateFrom ? parseDay(me.dateFrom) : new Date(today.getTime() + 2 * 86_400_000);
    const to = me.dateTo ? parseDay(me.dateTo) : new Date(from.getTime() + 6 * 86_400_000);
    return { from, to: to < from ? from : to };
  }, [me.dateFrom, me.dateTo, today]);
}

/** Step 2: Vibers on your dates, each with one small first step you can send in a tap. */
export function WhosHere({ onNext }: { onNext: () => void }) {
  const today = useToday();
  const mine = useMyRange();
  const me = useDemo((s) => s.me);
  const blocked = useDemo((s) => s.blocked);
  const [all, setAll] = useState(false);

  const rows = useMemo<Row[]>(() => {
    if (!today || !mine) return [];
    return vibers
      .filter((v) => !blocked.includes(v.id))
      .map((v) => {
        const stay = stayOf(v, today);
        const overlap = stay.kind === "local" ? overlapDays(mine, mine) : overlapDays(mine, stay);
        const shared = v.interests.filter((i) => me.interests.includes(i));
        return { v, stay, overlap, shared, starter: starterFor(v, stay, mine, shared) };
      })
      .filter((r) => r.overlap > 0)
      .sort((a, b) => rank(b) - rank(a) || b.shared.length - a.shared.length || b.overlap - a.overlap);
  }, [today, mine, blocked, me.interests]);

  return (
    <div>
      <StepHead n={2} title="Who's here">
        {mine ? `${rows.length} Vibers are in Manali while you are (${rangeLabel(mine)}).` : "Vibers in Manali while you are."} Tap anyone to see their full profile and trust certificate, or say hi with one small thing.
      </StepHead>

      <aside className="mb-10 grid gap-4 bg-sage p-6 text-ivory md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-8 md:p-8" data-tone="dark">
        <p className="font-display text-[1.6rem] leading-tight font-bold tracking-[-0.02em] md:max-w-[16ch] md:text-[2rem]">Every friendship here starts with something this small.</p>
        <p className="text-[0.98rem]">
          You don&apos;t need a big plan. Split the cab from the bus stand. Share a café table. Ask for one local tip. Tap the small step under anyone and we send it for you. You can talk once they say yes.
        </p>
      </aside>

      {!today ? null : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {(all ? rows : rows.slice(0, 8)).map((r) => (
            <Person key={r.v.id} r={r} />
          ))}
        </ul>
      )}
      {!all && rows.length > 8 && (
        <div className="mt-10 flex justify-center">
          <button type="button" className="btn-ghost" onClick={() => setAll(true)}>
            Show all {rows.length}
          </button>
        </div>
      )}

      <NextStep label="Plans" onClick={onNext} />
    </div>
  );
}

const whereLine = (r: Row) =>
  r.stay.kind === "local" ? `Lives in ${areas[r.v.area].label}` : `Here ${rangeLabel(r.stay)} · ${r.overlap} ${r.overlap === 1 ? "day" : "days"} with you`;

function Person({ r }: { r: Row }) {
  return (
    <li className="flex min-w-0 flex-col">
      <Link href={`/home-v2/vibers/${r.v.id}`} className="group block" aria-label={`${r.v.name}, ${r.v.role}. See profile and trust certificate`}>
        <Cover src={r.v.photoUrl} className="aspect-[4/5] w-full">
          {r.v.sample && (
            <span className="absolute top-2 left-2">
              <SampleBadge />
            </span>
          )}
        </Cover>
        <span className="mt-2 block font-display text-[1.15rem] leading-tight font-bold tracking-[-0.02em] group-hover:underline">{firstName(r.v)}</span>
      </Link>
      <span className="text-sm text-ink2">{r.v.role}</span>
      <span className="mt-0.5 text-xs text-muted">{whereLine(r)}</span>
      {r.shared.length > 0 && (
        <span className="mt-2 flex flex-wrap gap-1">
          {r.shared.slice(0, 2).map((i) => (
            <span key={i} className="inline-flex h-6 items-center rounded-full bg-accent-wash px-2 text-xs text-sage-deep">
              {interestById[i]?.label ?? i}
            </span>
          ))}
        </span>
      )}
      <span className="mt-3">
        <StarterButton r={r} />
      </span>
    </li>
  );
}

/** the small first step: sends the message and a connect request together */
function StarterButton({ r }: { r: Row }) {
  const sent = useJourney().starters[r.v.id];
  const connection = useDemo((s) => s.connections[r.v.id]);
  if (connection === "connected")
    return (
      <Link href={`/chats?with=${r.v.id}`} className="btn-ghost btn-sm w-full">
        Message {firstName(r.v)}
      </Link>
    );
  if (sent || connection === "requested")
    return (
      <span role="status" className="block border border-line2 p-2 text-xs text-ink2">
        <span className="font-semibold text-ink">Sent.</span> {sent ? `“${sent}”` : ""} You can talk once {firstName(r.v)} says yes.
      </span>
    );
  return (
    <button
      type="button"
      className="btn-ghost btn-sm h-auto min-h-9 w-full py-1.5 text-left leading-snug"
      onClick={() => {
        journeyActions.sendStarter(r.v.id, r.starter.message);
        actions.requestConnection(r.v.id);
      }}
      aria-label={`${r.starter.label} with ${firstName(r.v)}`}
    >
      {r.starter.label} <span className="arrow" aria-hidden="true">→</span>
    </button>
  );
}
