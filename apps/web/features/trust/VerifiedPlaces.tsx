"use client";

import { useState } from "react";
import { properties } from "@/lib/demo/journey";
import { areas } from "@/lib/taxonomy";
import { VerifiedBadge } from "./bits";
import { FlagSheet } from "./FlagSheet";
import { VIBERS_CONNECT_URL } from "@/features/events/VibersConnect";

/**
 * places to stay and meet: only Vibers Connect verified properties (ARPIT, 2026-12-09; quick plans are the
 * one place any spot can go). Each opens its profile on Vibers Connect.
 */
export function VerifiedPlaces({ bare = false }: { bare?: boolean }) {
  const [flagSpot, setFlagSpot] = useState<string | null>(null);
  const verified = properties.filter((p) => p.verified);
  return (
    <section aria-labelledby={bare ? undefined : "stay-meet"} aria-label={bare ? "Places to stay and meet" : undefined} className={bare ? "" : "mt-14"}>
      {!bare && (
        <h2 id="stay-meet" className="font-display text-[1.7rem] leading-none font-bold tracking-[-0.025em] md:text-[2.2rem]">
          Places to stay and meet
        </h2>
      )}
      <p className="mt-2 max-w-2xl text-sm text-ink2">
        Every place here is <strong className="text-ink">Vibers Connect verified</strong>: if you raise a flag, their staff come to you, and Vibers Club tracks every case.
      </p>
      <ul className="mt-5 border-b border-ink">
        {verified.map((p) => (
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
            <div className="flex flex-wrap items-start gap-4 md:justify-end">
              <div className="flex flex-col items-start gap-1.5">
                <VerifiedBadge verified={p.verified} />
                {/* the property's own page on Vibers Connect (ARPIT, 2026-12-09) */}
                <a href={p.vcUrl ?? VIBERS_CONNECT_URL} target="_blank" rel="noopener noreferrer" className="link text-sm" aria-label={`Visit ${p.name}'s profile on Vibers Connect (opens in a new tab)`}>
                  Visit profile <span aria-hidden="true">↗</span>
                </a>
              </div>
              <button type="button" className="link mt-1 text-xs" onClick={() => setFlagSpot(p.name)}>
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
