"use client";

import Link from "next/link";
import { EventCard } from "@/features/events/EventCard";
import { events } from "@/lib/demo/data";
import { properties } from "@/lib/demo/journey";
import { areas } from "@/lib/taxonomy";
import { NextStep, StepHead, VerifiedBadge } from "@/features/trust/bits";

/** Step 4: where to stay and go (Explore and Events together), with verified places first. */
export function PlacesStep({ onNext, onFlag }: { onNext: () => void; onFlag: (spot: string) => void }) {
  const sorted = [...properties].sort((a, b) => Number(b.verified) - Number(a.verified));
  return (
    <div>
      <StepHead n={4} title="Places">
        Where to stay, eat and meet. Pick Vibers Connect verified places when you can: their staff come to you if anything goes wrong.
      </StepHead>

      <div className="mb-10 grid gap-4 sm:grid-cols-2">
        <div className="border-2 border-ink p-5">
          <VerifiedBadge verified />
          <p className="mt-3 text-sm text-ink2">
            Staff come to you if you raise a flag, and every case is tracked by Vibers Club. If a Viber causes trouble and it is confirmed, they are banned. How the place handled each case shows on its page.
          </p>
        </div>
        <div className="border border-line2 p-5">
          <VerifiedBadge verified={false} />
          <p className="mt-3 text-sm text-ink2">
            Flags on Vibers still count, but nobody at the place has to act. If someone who is not on Vibers Club causes trouble here, Vibers Club cannot step in.
          </p>
        </div>
      </div>

      <h3 className="mb-4 font-display text-[1.5rem] leading-none font-bold tracking-[-0.02em]">Places to stay and meet</h3>
      <ul className="border-b border-ink">
        {sorted.map((p) => (
          <li key={p.id} className="grid gap-2 border-t border-ink py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-6">
            <div className="min-w-0">
              <p className="text-sm text-muted">
                {p.kind} · {areas[p.area].label}
              </p>
              <p className="font-display text-[1.25rem] leading-tight font-bold tracking-[-0.02em]">{p.name}</p>
              {p.record && (
                <p className="mt-1 text-sm text-ink2">
                  <span className="font-semibold">Record:</span> {p.record}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <VerifiedBadge verified={p.verified} />
              <button type="button" className="link text-xs" onClick={() => onFlag(p.name)}>
                Raise a flag
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-14 mb-5 flex items-end justify-between gap-3">
        <h3 className="font-display text-[1.5rem] leading-none font-bold tracking-[-0.02em]">Happening this week</h3>
        <Link href="/events" className="link text-sm">
          All events <span className="arrow" aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="grid gap-8 md:grid-cols-3">
        {events.slice(0, 3).map((e) => (
          <EventCard key={e.id} e={e} compact />
        ))}
      </div>
      <p className="mt-8 text-sm">
        <Link href="/explore" className="link">
          Places to see in Manali <span className="arrow" aria-hidden="true">→</span>
        </Link>
      </p>

      <NextStep label="Stay safe" onClick={onNext} />
    </div>
  );
}
