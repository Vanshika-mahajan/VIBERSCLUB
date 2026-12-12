"use client";

import { useState } from "react";
import { Sheet } from "@/features/plans/Sheet";
import {
  ADULT,
  adultOn,
  ageLabel,
  ageOn,
  fitsAge,
  type AgeRange,
} from "@/lib/demo/ages";
import { isoDay } from "@/lib/demo/dates";
import { journeyActions, useJourney, type AgeMethod } from "@/lib/demo/journey";
import { useToday } from "@/lib/demo/useToday";

const METHODS: { id: AgeMethod; title: string; line: string }[] = [
  {
    id: "digilocker",
    title: "DigiLocker",
    line: "For India. Aadhaar shares only your birth date. About a minute.",
  },
  {
    id: "id",
    title: "Passport or ID",
    line: "Visiting from abroad? A photo of your ID and a quick selfie.",
  },
];
const methodName: Record<AgeMethod, string> = {
  digilocker: "DigiLocker",
  id: "passport or ID",
};

/** my verified age today, or null when I haven't checked it yet (or while prerendering) */
export function useMyAge(): number | null {
  const { ageCheck } = useJourney();
  const today = useToday();
  return ageCheck && today ? ageOn(ageCheck.dob, today) : null;
}

/** whether I may join an event for `range`: ok, verify first, under 18, or outside the host's range */
export function useAgeFit(range?: AgeRange | null): {
  state: "ok" | "verify" | "under" | "outside";
  age: number | null;
} {
  const age = useMyAge();
  if (age === null) return { state: range ? "verify" : "ok", age };
  if (age < ADULT) return { state: "under", age };
  return { state: fitsAge(range, age) ? "ok" : "outside", age };
}

/** the line under a Join button when the age doesn't let me in, with a way to verify */
export function AgeJoinNote({
  range,
  onVerify,
}: {
  range?: AgeRange | null;
  onVerify: () => void;
}) {
  const { state, age } = useAgeFit(range);
  if (state === "ok") return null;
  if (state === "verify")
    return (
      <p className="text-sm text-ink2">
        This one is for ages {ageLabel(range)}.{" "}
        <button type="button" className="link font-semibold" onClick={onVerify}>
          Verify your age
        </button>{" "}
        to join.
      </p>
    );
  if (state === "under")
    return (
      <p className="text-sm text-ink2">
        Vibers Club is 18+. See you on your 18th.
      </p>
    );
  return (
    <p className="text-sm text-ink2">
      The host made this one for ages {ageLabel(range)}, and you&apos;re {age}.
      Plenty more for you on Events.
    </p>
  );
}

/** Prove you're 18+: pick DigiLocker or an ID, then (in the demo) type the birth date it would share */
export function AgeCheckSheet({ onClose }: { onClose: () => void }) {
  const today = useToday();
  const { ageCheck } = useJourney();
  const [method, setMethod] = useState<AgeMethod | null>(null);
  const [dob, setDob] = useState("");
  const [tried, setTried] = useState(false);
  const age = ageCheck && today ? ageOn(ageCheck.dob, today) : null;
  const dobError = !/^\d{4}-\d{2}-\d{2}$/.test(dob)
    ? "Pick the birth date on your ID."
    : today && dob > isoDay(today)
      ? "That date hasn't happened yet."
      : "";

  return (
    <Sheet label="Verify your age" onClose={onClose}>
      <h3 className="display text-[1.8rem] leading-none">
        Prove you&apos;re 18+
      </h3>
      {ageCheck && age !== null ? (
        <div className="mt-4 space-y-4">
          {age >= ADULT ? (
            <>
              <p className="text-lg font-semibold">
                Verified. You&apos;re {age}.
              </p>
              <p className="text-ink2">
                Checked with {methodName[ageCheck.method]}. Hosts see that
                you&apos;re verified, never your birth date. Events made for
                your age open up for you.
              </p>
            </>
          ) : (
            <>
              <p className="text-lg font-semibold">
                You&apos;re {age}. Vibers Club is 18+.
              </p>
              <p className="text-ink2">
                Come back on{" "}
                {adultOn(ageCheck.dob).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
                . We&apos;ll keep the chai warm.
              </p>
            </>
          )}
          <button type="button" className="btn" onClick={onClose}>
            Done
          </button>
        </div>
      ) : !method ? (
        <div className="mt-4">
          <p className="text-ink2">
            We check once, with an official ID, so everyone here is who they
            say. We keep your birth date, not the document.
          </p>
          <ul className="mt-4 grid gap-3" aria-label="How to verify">
            {METHODS.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  className="w-full cursor-pointer border border-ink p-4 text-left transition-colors hover:bg-sand"
                  onClick={() => setMethod(m.id)}
                >
                  <span className="block font-display text-lg leading-none font-bold">
                    {m.title}{" "}
                    <span className="arrow text-base" aria-hidden="true">
                      →
                    </span>
                  </span>
                  <span className="mt-1.5 block text-sm text-ink2">
                    {m.line}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <form
          className="mt-4 grid gap-4"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (!dobError) journeyActions.verifyAge(dob, method);
          }}
        >
          <p className="text-ink2">
            {method === "digilocker"
              ? "DigiLocker opens, you sign in with Aadhaar and tap Allow. We get your birth date and nothing else."
              : "You snap your passport or ID and a selfie. The checker matches the two and sends us your birth date."}
          </p>
          <label className="block">
            <span className="block text-sm font-semibold">
              Birth date on your ID
            </span>
            <input
              type="date"
              className="field mt-1"
              value={dob}
              max={today ? isoDay(today) : undefined}
              onChange={(e) => setDob(e.target.value)}
              aria-invalid={tried && !!dobError}
              aria-describedby="dob-help dob-error"
            />
            {tried && dobError && (
              <span
                id="dob-error"
                className="mt-1 block text-sm font-semibold text-danger"
              >
                {dobError}
              </span>
            )}
            <span id="dob-help" className="mt-1 block text-xs text-muted">
              Demo only: you type it here. The real check reads it from{" "}
              {methodName[method]}, so nobody can type a fake one.
            </span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className="btn">
              Verify my age
            </button>
            <button
              type="button"
              className="link text-sm"
              onClick={() => setMethod(null)}
            >
              ← Another way
            </button>
          </div>
        </form>
      )}
    </Sheet>
  );
}

/** the age check as a strip in Your trip: what it is, and the button to do it (or the result) */
export function AgeCheckRow() {
  const { ageCheck } = useJourney();
  const age = useMyAge();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-ink p-3">
      <span>
        <span className="block font-semibold">
          {ageCheck && age !== null
            ? age >= ADULT
              ? `Age verified: ${age}`
              : "Vibers Club is 18+"
            : "Age check"}
        </span>
        <span className="block text-sm text-ink2">
          {ageCheck && age !== null
            ? age >= ADULT
              ? `Checked with ${methodName[ageCheck.method]}. Hosts see the tick, not your birth date.`
              : "Your age check says under 18, so joining stays closed for now."
            : "One minute with DigiLocker or your passport. Real ages, real people."}
        </span>
      </span>
      {ageCheck ? (
        <button
          type="button"
          className="link text-sm"
          onClick={() => journeyActions.clearAgeCheck()}
        >
          Undo (demo)
        </button>
      ) : (
        <button
          type="button"
          className="btn-ghost"
          onClick={() => setOpen(true)}
        >
          Verify my age
        </button>
      )}
      {open && <AgeCheckSheet onClose={() => setOpen(false)} />}
    </div>
  );
}
