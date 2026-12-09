"use client";

import { useState } from "react";
import { isoDay, parseDay } from "@/lib/demo/dates";
import { journeyActions, useJourney } from "@/lib/demo/journey";
import { actions, useDemo } from "@/lib/demo/store";
import { useToday } from "@/lib/demo/useToday";
import { NextStep, StepHead } from "@/features/trust/bits";
import { TrustCertificate } from "@/features/trust/TrustCertificate";

/** Step 1: who you are and when you are in Manali. This is the whole sign-up in the demo. */
export function YourDates({ onNext }: { onNext: () => void }) {
  const today = useToday();
  const me = useDemo((s) => s.me);
  const { gender } = useJourney();
  const [idChecked, setIdChecked] = useState(false);
  const from = me.dateFrom || (today ? isoDay(new Date(today.getTime() + 2 * 86_400_000)) : "");
  const to = me.dateTo || (today ? isoDay(new Date(today.getTime() + 8 * 86_400_000)) : "");
  const nights = from && to ? Math.max(0, Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86_400_000)) : 0;
  const ready = Boolean(me.name.trim() && from && to && gender);

  return (
    <div>
      <StepHead n={1} title="Your dates">
        Tell us when you are in Manali. We show you the Vibers who are here on the same days, so you can meet before you even arrive.
      </StepHead>

      <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_320px]">
        <form
          className="grid gap-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (!ready) return;
            actions.updateMe({ dateFrom: from, dateTo: to });
            onNext();
          }}
        >
          <label className="block">
            <span className="block font-semibold">Your first name</span>
            <input className="field mt-2" value={me.name} onChange={(e) => actions.updateMe({ name: e.target.value })} autoComplete="given-name" required />
          </label>

          <fieldset>
            <legend className="font-semibold">You are in Manali</legend>
            <div className="mt-2 flex flex-wrap items-end gap-4">
              <label className="text-sm">
                <span className="block text-muted">Arriving</span>
                <input type="date" className="field mt-1 w-auto" value={from} onChange={(e) => actions.updateMe({ dateFrom: e.target.value })} />
              </label>
              <label className="text-sm">
                <span className="block text-muted">Leaving</span>
                <input type="date" className="field mt-1 w-auto" value={to} min={from || undefined} onChange={(e) => actions.updateMe({ dateTo: e.target.value })} />
              </label>
              {nights > 0 && <p className="pb-3 text-sm text-ink2">{nights} {nights === 1 ? "night" : "nights"}</p>}
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-semibold">You are</legend>
            <div className="mt-2 grid max-w-md grid-cols-2 gap-3">
              {(["woman", "man"] as const).map((g) => (
                <button key={g} type="button" className="chip h-12 justify-center text-base" aria-pressed={gender === g} onClick={() => journeyActions.setGender(g)}>
                  A {g}
                </button>
              ))}
            </div>
            <p className="mt-2 max-w-md text-sm text-ink2">
              This sets how your plans work. <strong>Women choose who joins their plans.</strong> Men&apos;s plans are open to anyone.
            </p>
          </fieldset>

          <div>
            <button type="submit" className="btn" disabled={!ready} aria-disabled={!ready}>
              See who is here on my dates <span className="arrow" aria-hidden="true">→</span>
            </button>
            {!ready && <p className="mt-2 text-sm text-muted">Fill in your name, dates and who you are to continue.</p>}
          </div>
        </form>

        <aside>
          <TrustCertificate c={{ name: me.name || "You", phone: true, id: idChecked, plansDone: 0, vibersMet: 0, since: "Today", level: "none" }} mine onVerify={() => setIdChecked(true)} />
          <p className="mt-3 text-sm text-ink2">Your trust certificate shows on your profile. It fills in as you check your ID and do plans with other Vibers.</p>
        </aside>
      </div>

      {ready && <NextStep label="Who's here" onClick={onNext} />}
    </div>
  );
}
