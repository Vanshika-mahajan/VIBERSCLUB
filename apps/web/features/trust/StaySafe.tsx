"use client";

import { FoldParts } from "@/components/FoldParts";
import { usePolish } from "@/features/polish/polish";

import { useState } from "react";
import { properties, useJourney } from "@/lib/demo/journey";
import { viberById } from "@/lib/demo/people";
import { whatHappens, type Offender } from "@/lib/demo/trust";
import { FlagIcon, StepHead } from "@/features/trust/bits";
import { Outcome } from "@/features/trust/Outcome";
import { TrustCertificate } from "@/features/trust/TrustCertificate";

/** How flags work, in four plain cases, and the button to raise one. Home's Stay safe tab, and step 5 of /home-v2 (`step`). */
export function StaySafe({ onFlag, step = false }: { onFlag: () => void; step?: boolean }) {
  const [verified, setVerified] = useState(true);
  const [offender, setOffender] = useState<Offender>("viber");
  const out = whatHappens({ verified }, offender);
  const { flags } = useJourney();
  const polish = usePolish();

  return (
    <div>
      {step ? (
        <StepHead n={5} title="Stay safe">
          If someone makes you uncomfortable at a plan or a place, raise a flag. Here is exactly what happens next.
        </StepHead>
      ) : (
        <p className="mb-6 max-w-xl text-ink2">If someone makes you uncomfortable at a plan or a place, raise a flag. Here is exactly what happens next.</p>
      )}

      <div className="mb-12 flex flex-wrap items-center gap-4 bg-sage p-6 text-ivory" data-tone="dark">
        <p className="max-w-xl flex-1 text-[0.98rem]">Raise a flag any time from a plan, a place or someone&apos;s profile. Only Vibers Club and the place see it.</p>
        <button type="button" className="btn" onClick={onFlag}>
          Raise a flag
        </button>
      </div>

      {polish ? (
        <FoldParts
          perch="safe"
          perchSide="right"
          inline
          label="Parts of Stay safe"
          parts={[
            { id: "after", title: "What happens after a flag?", line: "Two taps, and you see the whole path.", node: (
<>
      <h3 className="mb-2 font-display text-[1.5rem] leading-none font-bold tracking-[-0.02em]">What happens after a flag?</h3>
      <p className="mb-5 text-sm text-ink2">Pick the two things you know, and we show what happens.</p>
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Where are you?</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="chip" aria-pressed={verified} onClick={() => setVerified(true)}>
              A verified place
            </button>
            <button type="button" className="chip" aria-pressed={!verified} onClick={() => setVerified(false)}>
              A place that is not verified
            </button>
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Who is causing trouble?</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="chip" aria-pressed={offender === "viber"} onClick={() => setOffender("viber")}>
              A Viber
            </button>
            <button type="button" className="chip" aria-pressed={offender === "not-viber"} onClick={() => setOffender("not-viber")}>
              Someone not on Vibers Club
            </button>
          </div>
        </fieldset>
      </div>

      <Outcome out={out} />

</>
            ) },
            { id: "three", title: "The three flags", line: "Yellow, orange, red. Then out.", node: (
<>
      <h3 className="mb-2 font-display text-[1.5rem] leading-none font-bold tracking-[-0.02em]">The three flags</h3>
      <p className="mb-5 max-w-2xl text-sm text-ink2">
        At places that are not verified, flags on a Viber add up. Three flags from three different people, at least a day apart, mean a ban. At a verified place, one confirmed flag that isn&apos;t settled is enough.
      </p>
      <ol className="grid gap-3 sm:grid-cols-3">
        {(
          [
            ["yellow", "1st flag", "Private. Vibers Club notes it."],
            ["orange", "2nd flag", "From someone else, on another day. Still private."],
            ["red", "3rd flag", "From a third person. Banned, and the profile says so."],
          ] as const
        ).map(([level, title, text]) => (
          <li key={level} className="flex gap-3 border border-ink p-4">
            <FlagIcon level={level} size={26} />
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="block text-sm text-ink2">{text}</span>
            </span>
          </li>
        ))}
      </ol>
      <ul className="mt-5 grid gap-2 text-sm text-ink2">
        <li>
          <strong className="text-ink">Settled?</strong> If the person apologises and you accept, the flag is withdrawn.
        </li>
        <li>
          <strong className="text-ink">Banned?</strong> A banned Viber can ask Vibers Club to review the ban.
        </li>
        <li>
          <strong className="text-ink">Profiles</strong> show no flags until one is red. Here is what a banned profile looks like:
        </li>
      </ul>
      <div className="mt-5 max-w-sm">
        <TrustCertificate c={{ name: "Example Viber", phone: true, id: true, plansDone: 4, vibersMet: 9, since: "Jun 2026", level: "red" }} />
      </div>

</>
            ) },
            ...(flags.length > 0 ? [{ id: "mine", title: "Flags you raised", line: "Where each one stands.", node: (
      <section className="mt-14" aria-labelledby="my-flags">
          <h3 id="my-flags" className="mb-4 font-display text-[1.5rem] leading-none font-bold tracking-[-0.02em]">
            Flags you raised
          </h3>
          <ul className="border-b border-ink">
            {flags.map((f) => {
              const place = properties.find((p) => p.id === f.placeId);
              const who = f.viberId ? viberById[f.viberId]?.name : "Someone not on Vibers Club";
              const o = whatHappens({ verified: place?.verified ?? false }, f.offender);
              return (
                <li key={f.id} className="border-t border-ink py-4 text-sm">
                  <p className="font-semibold">
                    {who} at {place?.name ?? "a place that is not listed"}
                  </p>
                  <p className="text-ink2">{o.title}. {o.steps[1]?.text}</p>
                </li>
              );
            })}
          </ul>
        </section>
            ) }] : []),
          ]}
        />
      ) : (
        <>
      <h3 className="mb-2 font-display text-[1.5rem] leading-none font-bold tracking-[-0.02em]">What happens after a flag?</h3>
      <p className="mb-5 text-sm text-ink2">Pick the two things you know, and we show what happens.</p>
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Where are you?</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="chip" aria-pressed={verified} onClick={() => setVerified(true)}>
              A verified place
            </button>
            <button type="button" className="chip" aria-pressed={!verified} onClick={() => setVerified(false)}>
              A place that is not verified
            </button>
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Who is causing trouble?</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="chip" aria-pressed={offender === "viber"} onClick={() => setOffender("viber")}>
              A Viber
            </button>
            <button type="button" className="chip" aria-pressed={offender === "not-viber"} onClick={() => setOffender("not-viber")}>
              Someone not on Vibers Club
            </button>
          </div>
        </fieldset>
      </div>

      <Outcome out={out} />

      <h3 className="mt-14 mb-2 font-display text-[1.5rem] leading-none font-bold tracking-[-0.02em]">The three flags</h3>
      <p className="mb-5 max-w-2xl text-sm text-ink2">
        At places that are not verified, flags on a Viber add up. Three flags from three different people, at least a day apart, mean a ban. At a verified place, one confirmed flag that isn&apos;t settled is enough.
      </p>
      <ol className="grid gap-3 sm:grid-cols-3">
        {(
          [
            ["yellow", "1st flag", "Private. Vibers Club notes it."],
            ["orange", "2nd flag", "From someone else, on another day. Still private."],
            ["red", "3rd flag", "From a third person. Banned, and the profile says so."],
          ] as const
        ).map(([level, title, text]) => (
          <li key={level} className="flex gap-3 border border-ink p-4">
            <FlagIcon level={level} size={26} />
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="block text-sm text-ink2">{text}</span>
            </span>
          </li>
        ))}
      </ol>
      <ul className="mt-5 grid gap-2 text-sm text-ink2">
        <li>
          <strong className="text-ink">Settled?</strong> If the person apologises and you accept, the flag is withdrawn.
        </li>
        <li>
          <strong className="text-ink">Banned?</strong> A banned Viber can ask Vibers Club to review the ban.
        </li>
        <li>
          <strong className="text-ink">Profiles</strong> show no flags until one is red. Here is what a banned profile looks like:
        </li>
      </ul>
      <div className="mt-5 max-w-sm">
        <TrustCertificate c={{ name: "Example Viber", phone: true, id: true, plansDone: 4, vibersMet: 9, since: "Jun 2026", level: "red" }} />
      </div>

      {flags.length > 0 && (
        <section className="mt-14" aria-labelledby="my-flags">
          <h3 id="my-flags" className="mb-4 font-display text-[1.5rem] leading-none font-bold tracking-[-0.02em]">
            Flags you raised
          </h3>
          <ul className="border-b border-ink">
            {flags.map((f) => {
              const place = properties.find((p) => p.id === f.placeId);
              const who = f.viberId ? viberById[f.viberId]?.name : "Someone not on Vibers Club";
              const o = whatHappens({ verified: place?.verified ?? false }, f.offender);
              return (
                <li key={f.id} className="border-t border-ink py-4 text-sm">
                  <p className="font-semibold">
                    {who} at {place?.name ?? "a place that is not listed"}
                  </p>
                  <p className="text-ink2">{o.title}. {o.steps[1]?.text}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}
        </>
      )}
    </div>
  );
}
