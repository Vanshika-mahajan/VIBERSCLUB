"use client";

import { useEffect, useMemo, useState } from "react";
import { Avatar, Empty, PageHeader, SampleBadge, toast } from "@/components/ui";
import { viberById } from "@/lib/demo/people";
import {
  allPlans,
  isIn,
  kindLabel,
  peopleIn,
  planActions,
  planKinds,
  planStatus,
  spotsLeft,
  usePlansState,
  whenLabel,
  type Plan,
  type PlanKind,
} from "@/lib/demo/plans";
import { useToday } from "@/lib/demo/useToday";
import { areas } from "@/lib/taxonomy";
import { NewPlanForm } from "./NewPlanForm";
import { nameOf, PlanChat } from "./PlanChat";
import { Sheet } from "./Sheet";

type When = "all" | "today" | "tomorrow";

/** Quick plans: small things to do together, today and tomorrow. Tap Join and the plan's chat opens. */
export function PlansScreen({ inline = false }: { inline?: boolean } = {}) {
  const today = useToday();
  const now = today?.getTime() ?? 0;
  const s = usePlansState();
  const [when, setWhen] = useState<When>("all");
  const [kind, setKind] = useState<PlanKind | "all">("all");
  const [composing, setComposing] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  // a page you leave stays mounted, so close any sheet on the way out
  useEffect(
    () => () => {
      setComposing(false);
      setOpenId(null);
    },
    [],
  );

  const plans = useMemo(() => (now ? allPlans(s, now) : []), [s, now]);
  const mine = plans.filter((p) => isIn(s, p)).sort((a, b) => a.startsAt - b.startsAt);
  const midnight = useMemo(() => {
    const d = new Date(now);
    d.setHours(24, 0, 0, 0);
    return d.getTime();
  }, [now]);
  const open = plans
    .filter((p) => !isIn(s, p) && planStatus(p, now) !== "ended")
    .filter((p) => when === "all" || (when === "today" ? p.startsAt < midnight : p.startsAt >= midnight))
    .filter((p) => kind === "all" || p.kind === kind)
    .sort((a, b) => a.startsAt - b.startsAt);
  const current = plans.find((p) => p.id === openId);

  const join = (p: Plan) => {
    planActions.join(p.id);
    setOpenId(p.id);
  };

  return (
    <div>
      {inline ? (
        <p className="mb-6 max-w-xl text-ink2">Join something you already wanted to do. Meeting people happens along the way.</p>
      ) : (
        <PageHeader kicker="Manali, today and tomorrow" title={<>Quick <span className="accent-word">plans</span></>}>
          Join something you already wanted to do. Meeting people happens along the way.
        </PageHeader>
      )}

      <div className="mb-10 flex flex-wrap items-center gap-4 border-y border-ink py-4">
        <button type="button" className="btn" onClick={() => setComposing(true)} aria-haspopup="dialog">
          + New plan
        </button>
        <p className="text-sm text-ink2">Café, hike, sunset, jam. About 20 seconds to post.</p>
      </div>

      {mine.length > 0 && (
        <section aria-labelledby="mine" className="mb-12">
          <h2 id="mine" className="kicker mb-3">Your plans</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {mine.map((p) => {
              const st = planStatus(p, now);
              return (
                <li key={p.id}>
                  <button type="button" onClick={() => setOpenId(p.id)} className="card flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left transition hover:border-ink">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{p.title}</span>
                      <span className="block text-sm text-muted">
                        {st === "ended" ? "Ended · chat closed" : st === "now" ? "Happening now" : whenLabel(p.startsAt, now)} · {peopleIn(s, p)} in
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-medium text-accent">Chat <span className="arrow">→</span></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="open">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 id="open" className="font-display text-[1.7rem] leading-none font-bold tracking-[-0.025em] md:text-[2.2rem]">Open plans</h2>
          <div className="flex gap-2" role="group" aria-label="When">
            {(["all", "today", "tomorrow"] as When[]).map((w) => (
              <button key={w} type="button" className="chip" aria-pressed={when === w} onClick={() => setWhen(w)}>
                {w === "all" ? "Any time" : w === "today" ? "Today" : "Tomorrow"}
              </button>
            ))}
          </div>
        </div>
        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Kind of plan">
          <button type="button" className="chip" aria-pressed={kind === "all"} onClick={() => setKind("all")}>Everything</button>
          {planKinds.map((k) => (
            <button key={k.id} type="button" className="chip" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>{k.label}</button>
          ))}
        </div>

        {!today ? null : open.length === 0 ? (
          <Empty>No open plans like that right now. Post one, and people nearby will see it.</Empty>
        ) : (
          <ul className="border-t border-line">
            {open.map((p) => (
              <PlanRow key={p.id} plan={p} now={now} left={spotsLeft(s, p)} onJoin={() => join(p)} />
            ))}
          </ul>
        )}
      </section>

      {composing && today && (
        <Sheet label="New plan" onClose={() => setComposing(false)}>
          <NewPlanForm
            now={now}
            onPosted={(p) => {
              planActions.create(p);
              setComposing(false);
              setOpenId(p.id);
              toast("Your plan is up. Vibers nearby can join now.");
            }}
          />
        </Sheet>
      )}
      {current && (
        <Sheet label={`Plan: ${current.title}`} onClose={() => setOpenId(null)}>
          <PlanChat
            plan={current}
            now={now}
            onLeave={() => {
              planActions.leave(current.id);
              setOpenId(null);
              toast("You left the plan.");
            }}
          />
        </Sheet>
      )}
    </div>
  );
}

function PlanRow({ plan: p, now, left, onJoin }: { plan: Plan; now: number; left: number; onJoin: () => void }) {
  const host = viberById[p.hostId];
  const faces = [p.hostId, ...p.goingIds].slice(0, 4);
  return (
    <li className="grid gap-3 border-b border-line py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <span className="inline-flex h-6 items-center rounded-full bg-accent-wash px-2.5 text-xs font-medium text-sage-deep">
            {kindLabel(p.kind)} · {areas[p.area].label}
          </span>
          {planStatus(p, now) === "now" && <span className="text-xs font-semibold text-accent">Happening now</span>}
          {p.sample && <SampleBadge />}
        </div>
        <h3 className="font-display text-[1.35rem] leading-tight font-bold tracking-[-0.02em]">{p.title}</h3>
        <p className="mt-1 text-sm text-ink2">
          {whenLabel(p.startsAt, now)} · {host ? nameOf(p.hostId) : "A Viber"} {left > 0 ? `+ ${left} ${left === 1 ? "spot" : "spots"} left` : "· full"}
        </p>
      </div>
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <span className="flex -space-x-2" role="img" aria-label={`${faces.length} people already in`}>
          {faces.map((id) => (
            <Avatar key={id} name={viberById[id]?.name ?? "Viber"} src={viberById[id]?.photoUrl} size={30} />
          ))}
        </span>
        <button type="button" className="btn btn-sm min-w-24" disabled={left === 0} onClick={onJoin} aria-label={`Join ${p.title}`}>
          {left === 0 ? "Full" : "Join"}
        </button>
      </div>
    </li>
  );
}
