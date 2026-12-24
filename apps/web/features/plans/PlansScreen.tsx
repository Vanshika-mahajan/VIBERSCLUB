"use client";

import { awayNote, minutesBetween } from "@/features/placefirst/areas";
import { usePlaceState } from "@/features/placefirst/PlaceFirst";
import { usePlanWhere } from "@/features/placefirst/facts";
import { usePlaceFirst } from "@/features/placefirst/PlaceFirst";
import { planPhoto, useDaily } from "@/features/daily/daily";
import { usePhone } from "@/features/phone/phone";
import skin from "@/features/phone/skin.module.css";
import { FoldParts } from "@/components/FoldParts";
import { usePolish } from "@/features/polish/polish";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Avatar, PageHeader, SampleBadge, toast } from "@/components/ui";
import { VibeyEmpty as Empty } from "@/features/vibey3d/moments";
import { FlagSheet } from "@/features/trust/FlagSheet";
import { VerifiedBadge } from "@/features/trust/bits";
import { WhoJoins } from "@/features/trust/WhoJoins";
import { LiveClub } from "@/features/live/LiveClub";
import { liveSpotsLeft, useLive } from "@/features/live/live";
import { NearbyPlans } from "@/features/trust/NearbyPlans";
import { genderOf, iApprove, journeyActions, propertyAt, sampleAskers, useJourney } from "@/lib/demo/journey";
import { firstName, viberById } from "@/lib/demo/people";
import { joinRule } from "@/lib/demo/trust";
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
import { NewPlanForm } from "./NewPlanForm";
import { FindGroup } from "./FindGroup";
import { GroupDaySheet } from "./GroupDay";
import { useStep } from "@/features/daily/NextDemo";
import { nameOf, PlanChat } from "./PlanChat";
import { Sheet } from "./Sheet";

type When = "all" | "today" | "tomorrow";

/** Quick plans: small things to do together, today and tomorrow. Tap Join and the plan's chat opens. */
export function PlansScreen({ inline = false }: { inline?: boolean } = {}) {
  const tidy = useDaily(); // /preview/daily drops filler lines (ARPIT, 2026-12-20)
  const polish = usePolish();
  const today = useToday();
  const now = today?.getTime() ?? 0;
  const s = usePlansState();
  const [when, setWhen] = useState<When>("all");
  const [kind, setKind] = useState<PlanKind | "all">("all");
  const [composing, setComposing] = useState(false);
  // "Start a plan" from Home's Plans you could crash (step 9 demo) opens the form here
  useEffect(() => {
    const open = () => setComposing(true);
    addEventListener("vc:new-plan", open);
    return () => removeEventListener("vc:new-plan", open);
  }, []);
  const [openId, setOpenId] = useState<string | null>(null);
  const [seatId, setSeatId] = useState<string | null>(null);
  const [flagSpot, setFlagSpot] = useState<string | null>(null);
  const journey = useJourney();
  // a page you leave stays mounted, so close any sheet on the way out
  useEffect(
    () => () => {
      setComposing(false);
      setOpenId(null);
      setSeatId(null);
      setFlagSpot(null);
    },
    [],
  );

  // place-first demo: no place picked, so plans come from every place, with a place filter (ARPIT, 2026-12-22)
  const looking = !!usePlaceFirst()?.looking;
  const [town, setTown] = useState("all");
  const plans = useMemo(() => (now ? allPlans(s, now, looking) : []), [s, now, looking]);
  const { area } = usePlaceState();
  const near = (p: Plan) => (area && !p.place ? minutesBetween(area, p.area) : 0);
  // /preview: sample Vibers joining live take spots too (empty elsewhere)
  const live = useLive();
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
    .filter((p) => !looking || town === "all" || (p.place ?? "Manali") === town)
    // your area of Manali first, then nearest; nothing is hidden (2026-12-24)
    .sort((a, b) => near(a) - near(b) || a.startsAt - b.startsAt);
  const current = plans.find((p) => p.id === openId);
  const seating = plans.find((p) => p.id === seatId);
  // step 1 of ARPIT's screens (demo only): the open plan with the fewest seats left, as one big card
  const step1 = useStep(1);
  const chatDemo = useStep(1);
  // plans you can join straight away come first, so the steps after it can follow
  const needsAsk = (p: Plan) => (joinRule(genderOf(p.hostId)) === "approve" ? 1 : 0);
  const leftOf = (p: Plan) => liveSpotsLeft(spotsLeft(s, p), live.extra[p.id]);
  const lead = step1 ? [...open].filter((p) => leftOf(p) > 0 && p.startsAt < midnight).sort((a, b) => needsAsk(a) - needsAsk(b) || leftOf(a) - leftOf(b) || a.startsAt - b.startsAt)[0] : undefined;

  // the demo's hosts approve a request after a moment (a woman's plan: she picks who joins)
  useEffect(() => {
    if (!journey.asked.length) return;
    const t = setTimeout(() => {
      for (const id of journey.asked) {
        const p = allPlans(s, Date.now(), true).find((x) => x.id === id);
        planActions.join(id);
        journeyActions.clearAsk(id);
        if (p && viberById[p.hostId])
          toast(
            `${firstName(viberById[p.hostId])} approved you. You're in ${p.title}.`,
            // the demo: the approval opens the plan's chat in one tap (ARPIT, 2026-12-24)
            chatDemo ? { label: "Open the chat", run: () => setOpenId(id) } : undefined,
          );
      }
    }, 3500);
    return () => clearTimeout(t);
  }, [journey.asked, s, chatDemo]);

  const towns = ["all", ...new Set(plans.map((p) => p.place ?? "Manali"))];
  // one place open (Manali first, 2026-12-24): no row of one chip
  const placeChips = towns.length <= 2 ? null : (
    <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Place">
      {towns.map((t) => (
        <button key={t} type="button" className="chip" aria-pressed={town === t} onClick={() => setTown(t)}>
          {t === "all" ? "Everywhere" : t.split(",")[0]}
        </button>
      ))}
    </div>
  );

  const join = (p: Plan) => {
    const note = awayNote(area, p);
    if (note) toast(note);
    planActions.join(p.id);
    setOpenId(p.id);
  };

  return (
    <div>
      {inline ? (
        tidy ? null : <p className="mb-6 max-w-xl text-ink2">Join something you already wanted to do. Meeting people happens along the way.</p>
      ) : (
        <PageHeader kicker="Manali, today and tomorrow" title={<>Quick <span className="accent-word">plans</span></>}>
          Join something you already wanted to do. Meeting people happens along the way.
        </PageHeader>
      )}

      <div className="mb-10 flex flex-wrap items-center gap-4 border-y border-ink py-4">
        <button type="button" className="btn" onClick={() => setComposing(true)} aria-haspopup="dialog">
          + New plan
        </button>
        {!tidy && <p className="text-sm text-ink2">Café, hike, sunset, jam. About 20 seconds to post.</p>}
        {/* "You are" and "I approve who joins" are asked in the new-plan sheet and in Your vibe, not
            before anyone has seen a plan (2026-12-19) */}
      </div>

      {/* /preview only: the plans you can still make today, live (2026-12-19) */}
      <LiveClub title="Starting soon" />
      {polish ? (
        <FoldParts
          defaultOpen="open"
          perch="plans"
          perchSide="left"
          inline={inline}
          label="Parts of Quick plans"
          parts={[
            ...(mine.length > 0 ? [{ id: "mine", title: "Your plans", line: "The ones you said yes to.", node: (
        <section aria-labelledby="mine" className="mb-12">
          <h2 id="mine" className={tidy ? "sr-only" : "kicker mb-3"}>Your plans</h2>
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
          {iApprove(journey) &&
            mine
              .filter((p) => p.hostId === "me" && planStatus(p, now) !== "ended")
              .map((p) => <Approvals key={p.id} plan={p} approved={journey.approved[p.id] ?? []} />)}
        </section>
            ) }] : []),
            { id: "near", title: "Plans near you", line: "Close enough to walk. Fun enough to go.", node: <NearbyPlans /> },
            { id: "open", title: "Open plans", line: "Spots left. Strangers welcome.", node: (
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
        {looking && placeChips}
        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Kind of plan">
          <button type="button" className="chip" aria-pressed={kind === "all"} onClick={() => setKind("all")}>Everything</button>
          {planKinds.map((k) => (
            <button key={k.id} type="button" className="chip" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>{k.label}</button>
          ))}
        </div>

        {today && lead && <FindGroup plan={lead} left={leftOf(lead)} now={now} onMeet={() => setSeatId(lead.id)} />}
        {!today ? null : open.length === 0 ? (
          <Empty>No open plans like that right now. Post one, and people nearby will see it.</Empty>
        ) : (
          <ul className="border-t border-line">
            {open.filter((p) => p !== lead).map((p) => (
              <PlanRow key={p.id} plan={p} now={now} left={liveSpotsLeft(spotsLeft(s, p), isIn(s, p) ? undefined : live.extra[p.id])} asked={journey.asked.includes(p.id)} onJoin={() => join(p)} onFlag={() => setFlagSpot(p.spot)} />
            ))}
          </ul>
        )}
      </section>
            ) },
          ]}
        />
      ) : (
        <>
      {mine.length > 0 && (
        <section aria-labelledby="mine" className="mb-12">
          <h2 id="mine" className={tidy ? "sr-only" : "kicker mb-3"}>Your plans</h2>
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
          {iApprove(journey) &&
            mine
              .filter((p) => p.hostId === "me" && planStatus(p, now) !== "ended")
              .map((p) => <Approvals key={p.id} plan={p} approved={journey.approved[p.id] ?? []} />)}
        </section>
      )}

      <NearbyPlans />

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
        {looking && placeChips}
        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Kind of plan">
          <button type="button" className="chip" aria-pressed={kind === "all"} onClick={() => setKind("all")}>Everything</button>
          {planKinds.map((k) => (
            <button key={k.id} type="button" className="chip" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>{k.label}</button>
          ))}
        </div>

        {today && lead && <FindGroup plan={lead} left={leftOf(lead)} now={now} onMeet={() => setSeatId(lead.id)} />}
        {!today ? null : open.length === 0 ? (
          <Empty>No open plans like that right now. Post one, and people nearby will see it.</Empty>
        ) : (
          <ul className="border-t border-line">
            {open.filter((p) => p !== lead).map((p) => (
              <PlanRow key={p.id} plan={p} now={now} left={liveSpotsLeft(spotsLeft(s, p), isIn(s, p) ? undefined : live.extra[p.id])} asked={journey.asked.includes(p.id)} onJoin={() => join(p)} onFlag={() => setFlagSpot(p.spot)} />
            ))}
          </ul>
        )}
      </section>

        </>
      )}

      {composing && today && (
        <Sheet label="New plan" onClose={() => setComposing(false)}>
          <div className="mb-4 border-b border-line pb-4">
            <WhoJoins />
          </div>
          {journey.gender && (
            <>
          <NewPlanForm
            now={now}
            onPosted={(p) => {
              planActions.create(p);
              setComposing(false);
              setOpenId(p.id);
              toast("Your plan is up. Vibers nearby can join now.");
            }}
          />
            </>
          )}
        </Sheet>
      )}
      {flagSpot !== null && <FlagSheet spot={flagSpot} onClose={() => setFlagSpot(null)} />}
      {seating && (
        <GroupDaySheet
          plan={seating}
          now={now}
          onClose={() => setSeatId(null)}
          onChat={() => {
            setSeatId(null);
            setOpenId(seating.id);
          }}
        />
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

function PlanRow({ plan: p, now, left, asked, onJoin, onFlag }: { plan: Plan; now: number; left: number; asked: boolean; onJoin: () => void; onFlag: () => void }) {
  const planWhere = usePlanWhere();
  const host = viberById[p.hostId];
  const faces = [p.hostId, ...p.goingIds].slice(0, 4);
  const rule = joinRule(genderOf(p.hostId));
  const name = host ? firstName(host) : "The host";
  const place = propertyAt(p.spot);
  // /preview/phone: every plan gets a poster cover with its title on it (ARPIT, 2026-12-20)
  const poster = usePhone();
  return (
    <li className="grid gap-3 border-b border-line py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        {poster && (
          <div className={skin.planCover} style={{ backgroundImage: `url(${planPhoto(p)})` }} aria-hidden="true">
            <span>{whenLabel(p.startsAt, now)}</span>
            <b>{p.title}</b>
          </div>
        )}
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <span className="inline-flex h-6 items-center rounded-full bg-accent-wash px-2.5 text-xs font-medium text-sage-deep">
            {kindLabel(p.kind)} · {planWhere(p)}
          </span>
          {planStatus(p, now) === "now" && <span className="text-xs font-semibold text-accent">Happening now</span>}
          {p.sample && <SampleBadge />}
          {place && <VerifiedBadge verified={place.verified} />}
        </div>
        <h3 className={`font-display text-[1.35rem] leading-tight font-bold tracking-[-0.02em] ${poster ? "sr-only" : ""}`}>{p.title}</h3>
        <p className="mt-1 text-sm text-ink2">
          {whenLabel(p.startsAt, now)} ·{" "}
          {host ? (
            <Link href={`/vibers/${host.id}`} className="hover:underline">
              {nameOf(p.hostId)}
            </Link>
          ) : (
            "A Viber"
          )}{" "}
          {left > 0 ? `+ ${left} ${left === 1 ? "spot" : "spots"} left` : "· full"}
        </p>
        <p className="mt-1 text-xs text-muted">
          {rule === "approve" ? `${name} picks who joins` : "Open: anyone can join"} ·{" "}
          <button type="button" className="link text-xs" onClick={onFlag}>
            Raise a flag
          </button>
        </p>
      </div>
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <span className="flex -space-x-2" role="img" aria-label={`${faces.length} people already in`}>
          {faces.map((id) => (
            <Avatar key={id} name={viberById[id]?.name ?? "Viber"} src={viberById[id]?.photoUrl} size={30} />
          ))}
        </span>
        {asked ? (
          <span role="status" className="inline-flex h-9 items-center border border-line2 px-3 text-[0.82rem] text-ink2">
            Waiting for {name}
          </span>
        ) : rule === "approve" && left > 0 ? (
          <button type="button" className="btn btn-sm min-w-24" onClick={() => journeyActions.ask(p.id)} aria-label={`Ask ${name} to join ${p.title}`}>
            Ask to join
          </button>
        ) : (
          <button type="button" className="btn btn-sm min-w-24" disabled={left === 0} onClick={onJoin} aria-label={`Join ${p.title}`}>
            {left === 0 ? "Full" : "Join"}
          </button>
        )}
      </div>
    </li>
  );
}

/** a woman's own plan: the people asking to join, with Approve only (no reject) */
function Approvals({ plan: p, approved }: { plan: Plan; approved: string[] }) {
  const waiting = sampleAskers.filter((id) => !approved.includes(id));
  return (
    <div className="mt-4 border border-ink p-4">
      <p className="font-semibold">{p.title}: asking to join</p>
      <p className="mt-1 text-sm text-ink2">
        {waiting.length ? "Approve the people you want. There is no reject: anyone you don't approve just isn't added, and nobody is told no." : "Everyone who asked is in."}
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {sampleAskers.map((id) => {
          const v = viberById[id];
          if (!v) return null;
          return (
            <li key={id} className="flex items-center justify-between gap-3 border border-line2 p-2">
              <Link href={`/vibers/${id}`} className="inline-flex min-w-0 items-center gap-2 text-sm hover:underline">
                <Avatar name={v.name} src={v.photoUrl} size={30} />
                <span className="truncate">{firstName(v)}</span>
              </Link>
              {approved.includes(id) ? (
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
    </div>
  );
}
