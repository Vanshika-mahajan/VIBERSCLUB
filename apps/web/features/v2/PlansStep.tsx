"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar, toast } from "@/components/ui";
import { NewPlanForm } from "@/features/plans/NewPlanForm";
import { Sheet } from "@/features/plans/Sheet";
import { genderOf, journeyActions, propertyAt, sampleAskers, useJourney } from "@/lib/demo/journey";
import { firstName, viberById } from "@/lib/demo/people";
import { allPlans, isIn, planActions, planStatus, spotsLeft, usePlansState, whenLabel, type Plan } from "@/lib/demo/plans";
import { joinRule, joinRuleText, type Gender } from "@/lib/demo/trust";
import { areas } from "@/lib/taxonomy";
import { useToday } from "@/lib/demo/useToday";
import { NextStep, StepHead, VerifiedBadge } from "@/features/trust/bits";

/** how long a sample host takes to approve in the demo */
const APPROVE_MS = 3500;

/**
 * Step 3: plans, one list (it replaces Quick plans, Day plans and This week). Every plan says how
 * you get in: a woman's plan needs her approval, a man's plan is open.
 */
export function PlansStep({ onNext, onFlag }: { onNext: () => void; onFlag: (spot: string) => void }) {
  const today = useToday();
  const state = usePlansState();
  const journey = useJourney();
  const [posting, setPosting] = useState(false);
  const now = today?.getTime() ?? 0;

  // the demo's hosts approve after a moment
  useEffect(() => {
    if (!journey.asked.length) return;
    const t = setTimeout(() => {
      for (const id of journey.asked) {
        const p = allPlans(state, Date.now()).find((x) => x.id === id);
        planActions.join(id);
        journeyActions.clearAsk(id);
        if (p) toast(`${firstName(viberById[p.hostId])} approved you. You're in ${p.title}.`);
      }
    }, APPROVE_MS);
    return () => clearTimeout(t);
  }, [journey.asked, state]);

  if (!today) return null;
  const plans = allPlans(state, now)
    .filter((p) => planStatus(p, now) !== "ended")
    .sort((a, b) => a.startsAt - b.startsAt);
  const mine = plans.filter((p) => p.hostId === "me");
  const others = plans.filter((p) => p.hostId !== "me");

  return (
    <div>
      <StepHead n={3} title="Plans">
        Small things to do together, today and tomorrow. Join one, or post your own in 20 seconds.
      </StepHead>

      <div className="mb-10 grid gap-4 sm:grid-cols-2">
        <RuleCard rule="approve" title="When a woman hosts" text="She sees who asks to join and approves the people she wants. There is no reject button: anyone she doesn't approve simply isn't added, and nobody is told no." />
        <RuleCard rule="open" title="When a man hosts" text="The plan is open. Anyone can tap Join and come along, until the spots are full." />
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-[1.5rem] leading-none font-bold tracking-[-0.02em]">Plans you can join</h3>
        <button type="button" className="btn" onClick={() => setPosting(true)}>
          Post a plan
        </button>
      </div>

      {mine.length > 0 && (
        <ul className="mb-10 grid gap-4">
          {mine.map((p) => (
            <MyPlan key={p.id} p={p} gender={journey.gender} approved={journey.approved[p.id] ?? []} now={now} />
          ))}
        </ul>
      )}

      <ul className="border-b border-ink">
        {others.map((p) => (
          <PlanRow key={p.id} p={p} now={now} asked={journey.asked.includes(p.id)} inPlan={isIn(state, p)} left={spotsLeft(state, p)} onFlag={() => onFlag(p.spot)} />
        ))}
      </ul>

      {posting && (
        <Sheet label="Post a plan" onClose={() => setPosting(false)}>
          <h3 className="display text-[1.8rem] leading-none">Post a plan</h3>
          {journey.gender ? (
            <p className="mt-2 mb-4 text-sm text-ink2">
              {journey.gender === "woman" ? "You choose who joins. People ask, and you approve the ones you want." : "Your plan is open. Anyone can join until it is full."}
            </p>
          ) : (
            <div className="mt-3 mb-4">
              <p className="text-sm font-semibold">First, you are</p>
              <div className="mt-2 grid max-w-xs grid-cols-2 gap-2">
                {(["woman", "man"] as const).map((g) => (
                  <button key={g} type="button" className="chip justify-center" onClick={() => journeyActions.setGender(g)}>
                    A {g}
                  </button>
                ))}
              </div>
            </div>
          )}
          {journey.gender && (
            <NewPlanForm
              now={now}
              onPosted={(p) => {
                planActions.create(p);
                setPosting(false);
                toast("Your plan is up.");
              }}
            />
          )}
        </Sheet>
      )}

      <NextStep label="Places" onClick={onNext} />
    </div>
  );
}

function RuleCard({ rule, title, text }: { rule: "approve" | "open"; title: string; text: string }) {
  return (
    <div className="border border-ink p-5">
      <p className="kicker">{joinRuleText[rule].short}</p>
      <p className="mt-2 font-display text-[1.3rem] leading-tight font-bold tracking-[-0.02em]">{title}</p>
      <p className="mt-2 text-sm text-ink2">{text}</p>
    </div>
  );
}

function PlanRow({ p, now, asked, inPlan, left, onFlag }: { p: Plan; now: number; asked: boolean; inPlan: boolean; left: number; onFlag: () => void }) {
  const host = viberById[p.hostId];
  const rule = joinRule(genderOf(p.hostId));
  const place = propertyAt(p.spot);
  const name = host ? firstName(host) : "the host";
  return (
    <li className="grid gap-3 border-t border-ink py-5 md:grid-cols-[minmax(0,1fr)_220px] md:items-center md:gap-8">
      <div className="min-w-0">
        <p className="text-sm text-muted">{whenLabel(p.startsAt, now)} · {areas[p.area].label}</p>
        <p className="mt-1 font-display text-[1.35rem] leading-tight font-bold tracking-[-0.02em]">{p.title}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          {host && (
            <Link href={`/home-v2/vibers/${host.id}`} className="inline-flex items-center gap-2 hover:underline">
              <Avatar name={host.name} src={host.photoUrl} size={26} /> Hosted by {name}
            </Link>
          )}
          <span className="inline-flex h-6 items-center rounded-full bg-accent-wash px-2 text-xs text-sage-deep">{rule === "approve" ? `${name} picks who joins` : "Open, anyone can join"}</span>
          {place && <VerifiedBadge verified={place.verified} />}
        </div>
      </div>
      <div className="flex flex-col gap-2 md:items-stretch">
        {inPlan ? (
          <span role="status" className="inline-flex h-10 items-center justify-center border border-ink text-sm font-semibold">You&apos;re in</span>
        ) : asked ? (
          <span role="status" className="inline-flex h-10 items-center justify-center border border-line2 text-sm text-ink2">Waiting for {name} to approve</span>
        ) : left === 0 ? (
          <span className="inline-flex h-10 items-center justify-center border border-line2 text-sm text-muted">Full</span>
        ) : rule === "approve" ? (
          <button type="button" className="btn" onClick={() => journeyActions.ask(p.id)}>Ask to join</button>
        ) : (
          <button type="button" className="btn" onClick={() => planActions.join(p.id)}>Join</button>
        )}
        <span className="flex justify-between text-xs text-muted">
          <span>{left} {left === 1 ? "spot" : "spots"} left</span>
          <button type="button" className="link text-xs" onClick={onFlag}>Raise a flag</button>
        </span>
      </div>
    </li>
  );
}

function MyPlan({ p, gender, approved, now }: { p: Plan; gender: Gender | null; approved: string[]; now: number }) {
  const approve = gender === "woman";
  const waiting = sampleAskers.filter((id) => !approved.includes(id));
  return (
    <li className="border-2 border-ink p-5">
      <p className="kicker">Your plan · {whenLabel(p.startsAt, now)}</p>
      <p className="mt-1 font-display text-[1.35rem] leading-tight font-bold tracking-[-0.02em]">{p.title}</p>
      {approve ? (
        <>
          <p className="mt-3 text-sm text-ink2">
            {waiting.length ? `${waiting.length} people asked to join. Approve the ones you want. Nobody is told no; the rest just aren't added.` : "Nobody is waiting."}
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {sampleAskers.map((id) => {
              const v = viberById[id];
              if (!v) return null;
              const ok = approved.includes(id);
              return (
                <li key={id} className="flex items-center justify-between gap-3 border border-line2 p-2">
                  <span className="inline-flex min-w-0 items-center gap-2 text-sm">
                    <Avatar name={v.name} src={v.photoUrl} size={30} />
                    <span className="truncate">
                      {firstName(v)} <span className="text-muted">· {v.role}</span>
                    </span>
                  </span>
                  {ok ? (
                    <span className="text-sm font-semibold">Approved</span>
                  ) : (
                    <button type="button" className="btn btn-sm" onClick={() => journeyActions.approve(p.id, id)} aria-label={`Approve ${firstName(v)}`}>
                      Approve
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="mt-3 text-sm text-ink2">Open plan: anyone can join until the {p.spots} spots are full.</p>
      )}
    </li>
  );
}
