"use client";

import { iApprove, journeyActions, useJourney } from "@/lib/demo/journey";
import { genderLabel, type Gender } from "@/lib/demo/trust";

/**
 * Who you are, and whether you approve who joins your plans (ARPIT, 2026-12-09). The switch starts on
 * for a woman and off for a man or someone who prefers not to say; anyone can flip it.
 */
export function WhoJoins({
  dark = false,
  wide = false,
}: {
  dark?: boolean;
  wide?: boolean;
}) {
  const j = useJourney();
  const on = iApprove(j);
  return (
    <div
      className={
        wide ? "grid gap-4 md:grid-cols-2 md:items-center md:gap-8" : ""
      }
    >
      <div>
        <p className="text-sm font-semibold">You are</p>
        <div
          className="mt-2 flex flex-wrap gap-2"
          role="group"
          aria-label="You are"
        >
          {(["woman", "man", "unsaid"] as Gender[]).map((g) => (
            <button
              key={g}
              type="button"
              className="chip"
              aria-pressed={j.gender === g}
              onClick={() => journeyActions.setGender(g)}
            >
              {genderLabel[g]}
            </button>
          ))}
        </div>
      </div>
      {
        <label
          className={`${wide ? "" : "mt-4 "}flex cursor-pointer items-start justify-between gap-4 border p-3 ${dark ? "border-ivory/40" : "border-ink"}`}
        >
          <span>
            <span className="block font-semibold">
              I approve who joins my plans
            </span>
            <span
              className={`block text-sm ${dark ? "text-ivory/80" : "text-ink2"}`}
            >
              {on
                ? "People ask to join, and you approve the ones you want. Nobody is ever told no."
                : "Your plans are open: anyone can join until they are full."}
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            className="peer sr-only"
            checked={on}
            onChange={(e) => journeyActions.setApproveJoins(e.target.checked)}
          />
          <span
            aria-hidden="true"
            className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-silver transition peer-checked:bg-amber peer-focus-visible:ring-3 peer-focus-visible:ring-focus/40 after:absolute after:top-1 after:left-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:after:translate-x-5"
          />
        </label>
      }
    </div>
  );
}
