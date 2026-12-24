"use client";

import type { whatHappens } from "@/lib/demo/trust";

/** what happens after a flag, as numbered steps */
export function Outcome({ out }: { out: ReturnType<typeof whatHappens> }) {
  return (
    <div className={`p-5 md:p-6 ${out.tone === "gap" ? "border-2 border-dashed border-ink" : "border-2 border-ink"}`} aria-live="polite">
      <p className="font-display text-[1.35rem] leading-tight font-bold tracking-[-0.02em]">{out.title}</p>
      <ol className="mt-4 grid gap-0">
        {out.steps.map((s, i) => (
          <li key={i} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3 border-t border-line py-3">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-amber text-sm font-semibold text-on-amber">{i + 1}</span>
            <span>
              <span className="block text-sm font-semibold">{s.who}</span>
              <span className="block text-sm text-ink2">{s.text}</span>
            </span>
          </li>
        ))}
      </ol>
      {out.ifSettled && <p className="mt-3 border-t border-line pt-3 text-sm text-ink2">{out.ifSettled}</p>}
    </div>
  );
}
