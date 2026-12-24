import type { ReactNode } from "react";

/** Vibers Connect, the parent company, lists and verifies the properties events happen at. */
export const VIBERS_CONNECT_URL = "https://www.vibersconnect.com";

export function VibersConnectLink({ children }: { children: ReactNode }) {
  return (
    <a href={VIBERS_CONNECT_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/**
 * Events tab band (ARPIT, 2026-12-09): events happen only at Vibers Connect verified properties,
 * which are in Manali for now. Explore them, or list yours, on vibersconnect.com.
 */
export function VibersConnectBand() {
  return (
    <aside aria-labelledby="vc-band-title" className="my-8 grid gap-4 border-2 border-ink bg-espresso p-5 text-ivory md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-6" data-tone="dark">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-ivory/80 uppercase">Vibers Connect</p>
        <h3 id="vc-band-title" className="mt-1 font-display text-[1.5rem] leading-tight font-bold tracking-[-0.02em]">
          Every event is at a verified property
        </h3>
        <p className="mt-2 max-w-[60ch] text-sm text-ivory/85">
          Events happen only at properties verified by Vibers Connect, all in Manali for now. Their staff are there if anything goes wrong. Quick plans can be anywhere you travel.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <a href={VIBERS_CONNECT_URL} target="_blank" rel="noopener noreferrer" className="btn">
          Explore properties<span className="sr-only"> on Vibers Connect (opens in a new tab)</span>
        </a>
        <a href={VIBERS_CONNECT_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost border-ivory text-ivory">
          List your property<span className="sr-only"> on Vibers Connect (opens in a new tab)</span>
        </a>
      </div>
    </aside>
  );
}

/**
 * The same promise as a plain line at the very top of Events, not a part of its own (phone preview,
 * ARPIT 2026-12-20: "placed prior to everything and i dont want it to be a section heading").
 */
export function VibersConnectNote() {
  return (
    <p className="mb-5 border-l-4 border-brand bg-surface px-4 py-3 text-[0.95rem] leading-snug text-ink">
      Every event is at a property verified by Vibers Connect, with staff on hand if anything goes wrong.{" "}
      <a href={VIBERS_CONNECT_URL} target="_blank" rel="noopener noreferrer" className="font-semibold whitespace-nowrap underline underline-offset-2">
        See the properties<span className="sr-only"> on Vibers Connect (opens in a new tab)</span>
      </a>
    </p>
  );
}
