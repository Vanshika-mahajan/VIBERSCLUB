"use client";

import type { ReactNode } from "react";
import type { Level } from "@/lib/demo/trust";

/** small shared pieces of the simplified Home */

const flagFill: Record<Exclude<Level, "none">, string> = { yellow: "#E3B23C", orange: "#D5851F", red: "#B3261E" };

export function FlagIcon({ level, size = 18 }: { level: Exclude<Level, "none">; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" className="shrink-0">
      <path d="M4 2v17" stroke="#2A1B13" strokeWidth="1.6" strokeLinecap="square" />
      <path d="M5 3h11l-3 4 3 4H5z" fill={flagFill[level]} stroke="#2A1B13" strokeWidth="1.2" />
    </svg>
  );
}

/** a square badge for a Vibers Connect verified place */
export function VerifiedBadge({ verified }: { verified: boolean }) {
  return verified ? (
    <span className="inline-flex h-6 items-center gap-1.5 border border-ink bg-ink px-2 text-[0.72rem] font-semibold text-on-dark">
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
      Vibers Connect verified
    </span>
  ) : (
    <span className="inline-flex h-6 items-center border border-line2 px-2 text-[0.72rem] text-muted">Not verified</span>
  );
}

/** a numbered step heading: big numeral, title, one line saying what this step is for */
export function StepHead({ n, title, children }: { n: number; title: ReactNode; children: ReactNode }) {
  return (
    <header className="mb-8 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 border-b border-ink pb-5 md:gap-x-6">
      <span className="font-display text-[3.4rem] leading-[0.8] font-bold text-sage md:text-[5rem]" aria-hidden="true">
        {n}
      </span>
      <div>
        <h2 className="display text-[2rem] leading-[0.95] md:text-[3rem]">{title}</h2>
        <p className="mt-2 max-w-xl text-ink2">{children}</p>
      </div>
    </header>
  );
}

/** "Next: …" at the end of a step */
export function NextStep({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div className="mt-14 flex justify-end border-t border-line pt-5">
      <button type="button" className="btn" onClick={onClick}>
        Next: {label} <span className="arrow" aria-hidden="true">→</span>
      </button>
    </div>
  );
}
