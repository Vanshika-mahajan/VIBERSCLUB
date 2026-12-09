"use client";

import { useState } from "react";
import { properties } from "@/lib/demo/journey";
import { areas } from "@/lib/taxonomy";
import { VerifiedBadge } from "./bits";
import { FlagSheet } from "./FlagSheet";

/** places to stay and meet, Vibers Connect verified first, with what verified means (ARPIT, 2026-12-09) */
export function VerifiedPlaces() {
  const [flagSpot, setFlagSpot] = useState<string | null>(null);
  const sorted = [...properties].sort((a, b) => Number(b.verified) - Number(a.verified));
  return (
    <section aria-labelledby="stay-meet" className="mt-14">
      <h2 id="stay-meet" className="font-display text-[1.7rem] leading-none font-bold tracking-[-0.025em] md:text-[2.2rem]">
        Places to stay and meet
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-ink2">
        <strong className="text-ink">Vibers Connect verified</strong> places send staff to you if you raise a flag, and Vibers Club tracks every case. At places that are not verified, nobody has to act, and if someone who is not on Vibers Club causes trouble there, the club cannot step in.
      </p>
      <ul className="mt-5 border-b border-ink">
        {sorted.map((p) => (
          <li key={p.id} className="grid gap-2 border-t border-ink py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-6">
            <div className="min-w-0">
              <p className="text-sm text-muted">
                {p.kind} · {areas[p.area].label}
              </p>
              <p className="font-display text-[1.2rem] leading-tight font-bold tracking-[-0.02em]">{p.name}</p>
              {p.record && (
                <p className="mt-1 text-sm text-ink2">
                  <span className="font-semibold">Record:</span> {p.record}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <VerifiedBadge verified={p.verified} />
              <button type="button" className="link text-xs" onClick={() => setFlagSpot(p.name)}>
                Raise a flag
              </button>
            </div>
          </li>
        ))}
      </ul>
      {flagSpot !== null && <FlagSheet spot={flagSpot} onClose={() => setFlagSpot(null)} />}
    </section>
  );
}
