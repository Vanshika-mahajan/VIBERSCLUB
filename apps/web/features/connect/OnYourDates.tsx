"use client";

import { useTripFacts } from "@/features/placefirst/facts";
import { Block } from "@/features/bar/block";
import { useDaily } from "@/features/daily/daily";
import { FoldParts } from "@/components/FoldParts";
import { usePolish } from "@/features/polish/polish";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Cover, PageHeader, SampleBadge } from "@/components/ui";
import { VibeyEmpty as Empty, VibeyFinding } from "@/features/vibey3d/moments";
import type { Viber } from "@/features/discover/types";
import { isoDay, overlapDays, parseDay, rangeLabel, stayOf } from "@/lib/demo/dates";
import { starterFor, type Starter } from "@/lib/demo/journey";
import { firstName, vibers } from "@/lib/demo/people";
import { allPlans, isIn, usePlansState } from "@/lib/demo/plans";
import { actions, useDemo } from "@/lib/demo/store";
import { useToday } from "@/lib/demo/useToday";
import { areas, interestById } from "@/lib/taxonomy";

type Who = "all" | "visiting" | "local";

/** people arriving the same day as you come first: the shared cab is the easiest first step */
const cab = (x: { starter: Starter }) => Number(x.starter.label.startsWith("Split the cab"));

/**
 * The new Discover, without swiping: who is in Manali on your dates, and who is in your plans.
 * One Connect button; messaging opens once they accept (mutual-only, as before).
 */
export function OnYourDates({ inline = false }: { inline?: boolean } = {}) {
  const tidy = useDaily(); // /preview/daily drops filler lines (ARPIT, 2026-12-20)
  const polish = usePolish();
  const facts = useTripFacts();
  const today = useToday();
  const me = useDemo((s) => s.me);
  const blocked = useDemo((s) => s.blocked);
  const plansState = usePlansState();
  const [who, setWho] = useState<Who>("all");
  const [all, setAll] = useState(false);
  const [allLike, setAllLike] = useState(false);

  const mine = useMemo(() => {
    if (!today) return null;
    const from = me.dateFrom ? parseDay(me.dateFrom) : today;
    const to = me.dateTo ? parseDay(me.dateTo) : new Date(today.getTime() + 6 * 86_400_000);
    return { from, to: to < from ? from : to };
  }, [me.dateFrom, me.dateTo, today]);

  /** people in plans I'm in, with the plan that links us */
  const inPlans = useMemo(() => {
    if (!today) return [];
    const seen = new Map<string, string>();
    for (const p of allPlans(plansState, today.getTime())) {
      if (!isIn(plansState, p)) continue;
      for (const id of [p.hostId, ...p.goingIds]) if (id !== "me" && !seen.has(id)) seen.set(id, p.title);
    }
    return [...seen].flatMap(([id, plan]) => {
      const v = vibers.find((x) => x.id === id);
      return v && !blocked.includes(id) ? [{ v, plan }] : [];
    });
  }, [plansState, today, blocked]);

  const onDates = useMemo(() => {
    if (!today || !mine) return [];
    return vibers
      .filter((v) => !blocked.includes(v.id) && !inPlans.some((x) => x.v.id === v.id))
      .map((v) => {
        const stay = stayOf(v, today);
        const overlap = stay.kind === "local" ? overlapDays(mine, mine) : overlapDays(mine, stay);
        const shared = v.interests.filter((i) => me.interests.includes(i));
        return { v, stay, overlap, shared, starter: starterFor(v, stay, mine, shared) };
      })
      .filter((x) => x.overlap > 0 && (who === "all" || x.stay.kind === who))
      .sort((a, b) => cab(b) - cab(a) || b.shared.length - a.shared.length || b.overlap - a.overlap);
  }, [today, mine, blocked, me.interests, who, inPlans]);

  /** Discover (ARPIT, 2026-12-09): anyone who shares your interests, whatever their place or dates */
  const likeYou = useMemo(
    () =>
      vibers
        .filter((v) => !blocked.includes(v.id))
        .map((v) => ({ v, shared: v.interests.filter((i) => me.interests.includes(i)) }))
        .filter((x) => x.shared.length > 0)
        .sort((a, b) => b.shared.length - a.shared.length),
    [blocked, me.interests],
  );

  return (
    <div>
      <Block id="dates">
      {inline ? (
        <div className="mb-6">
          <h3 className="display text-[1.9rem] leading-none md:text-[2.6rem]">
            {facts.hasDates || !facts.where ? "Vibers on your dates" : `Vibers in ${facts.where}`}
          </h3>
          {!tidy && <p className="mt-3 max-w-xl text-ink2">No swiping. See who is in {facts.where || "Manali"} when you are, and who is in your plans. Connect when you would like to talk.</p>}
        </div>
      ) : (
        <PageHeader kicker="Discover" title={<>Vibers on your <span className="accent-word">dates</span></>}>
          No swiping. See who is in {facts.where || "Manali"} when you are, and who is in your plans. Connect when you would like to talk.
        </PageHeader>
      )}
      </Block>

      <Block id="dates">
      <div className="mb-12 flex flex-wrap items-end gap-4 border-y border-ink py-4">
        <p className="w-full font-semibold sm:w-auto sm:pb-2.5">
          {/* the place you picked, and no claim about dates you haven't given (ARPIT, 2026-12-22) */}
          {facts.looking ? "Pick a place first" : `You are in ${facts.where}`}
          {facts.place && !facts.hasDates ? ". Add your dates to see who overlaps." : ""}
        </p>
        <label className="text-sm">
          <span className="block text-muted">From</span>
          <input type="date" className="field mt-1 w-auto" value={me.dateFrom || (mine ? isoDay(mine.from) : "")} onChange={(e) => actions.updateMe({ dateFrom: e.target.value })} />
        </label>
        <label className="text-sm">
          <span className="block text-muted">To</span>
          <input type="date" className="field mt-1 w-auto" value={me.dateTo || (mine ? isoDay(mine.to) : "")} min={me.dateFrom || undefined} onChange={(e) => actions.updateMe({ dateTo: e.target.value })} />
        </label>
        {!tidy && <p className="text-xs text-muted sm:pb-3">Only Vibers who show their dates appear here, and only by area.</p>}
      </div>

      {!tidy && <aside className="mb-12 grid gap-3 bg-sage p-6 text-ivory md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-8" data-tone="dark">
        <p className="font-display text-[1.45rem] leading-tight font-bold tracking-[-0.02em] md:max-w-[17ch] md:text-[1.8rem]">Every friendship here starts with something this small.</p>
        <p className="text-[0.95rem]">
          Tap Connect under anyone. Once they say yes, the chat suggests a small first message, like splitting the cab from the bus stand or asking for one local tip.
        </p>
      </aside>}
      </Block>

      {polish ? (
        <FoldParts
          defaultOpen="dates"
          perch="vibers-like-you"
          perchSide="right"
          inline={inline}
          label="Parts of Vibers like you"
          parts={[
            { id: "dates", title: facts.hasDates ? "Here when you are" : "Here this week", line: facts.hasDates ? "Same dates, same place." : "Add your dates to see who overlaps.", node: (
      <section aria-labelledby="on-dates">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="on-dates" className="font-display mb-1 text-[1.7rem] leading-none font-bold tracking-[-0.025em] md:text-[2.2rem]">{facts.hasDates ? "Here when you are" : "Here this week"}</h2>
            <p className="text-sm text-ink2">{mine ? `${rangeLabel(mine)} · ${onDates.length} Vibers` : " "}</p>
          </div>
          <div className="flex gap-2" role="group" aria-label="Who">
            {(["all", "visiting", "local"] as Who[]).map((w) => (
              <button key={w} type="button" className="chip" aria-pressed={who === w} onClick={() => setWho(w)}>
                {w === "all" ? "Everyone" : w === "visiting" ? "Travellers" : "Locals"}
              </button>
            ))}
          </div>
        </div>
        {!today ? null : (
          <VibeyFinding watch={`${me.dateFrom ?? ""}|${me.dateTo ?? ""}`}>
        {onDates.length === 0 ? (
          <Empty>Nobody on these dates yet. Try wider dates.</Empty>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4" data-all={all || undefined}>
            {(all ? onDates : onDates.slice(0, 12)).map(({ v, stay, overlap, shared, starter }) => (
              <PersonCard
                key={v.id}
                v={v}
                starter={starter}
                line={stay.kind === "local" ? `Lives in ${areas[v.area].label}` : facts.hasDates ? `Here ${rangeLabel(stay)} · ${overlap} ${overlap === 1 ? "day" : "days"} with you` : `Here ${rangeLabel(stay)}`}
                shared={shared}
              />
            ))}
          </ul>
        )}
        {!all && onDates.length > 12 && (
          <div className="mt-10 flex justify-center">
            <button type="button" className="btn-ghost" onClick={() => setAll(true)}>
              Show all {onDates.length}
            </button>
          </div>
        )}
          </VibeyFinding>
        )}
      </section>
            ) },
            { id: "in-plans", title: "In your plans", line: "Already said yes to the same thing.", node: (
      <section aria-labelledby="in-plans" className="mt-14">
        <h2 id="in-plans" className="font-display mb-1 text-[1.7rem] leading-none font-bold tracking-[-0.025em] md:text-[2.2rem]">In your plans</h2>
        {!tidy && <p className="mb-5 text-sm text-ink2">The people you are already doing something with.</p>}
        {inPlans.length === 0 ? (
          <Empty>
            Join a plan and the people in it show up here. <Link href="/plans" className="link">See quick plans</Link>
          </Empty>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {inPlans.map(({ v, plan }) => (
              <PersonCard key={v.id} v={v} line={`In ${plan}`} />
            ))}
          </ul>
        )}
      </section>
            ) },
            { id: "like-you", title: "Vibers like you, anywhere", line: "Same hashtags, any dates.", node: (
      <section aria-labelledby="like-you" className="mt-16 border-t-2 border-ink pt-8">
        <div className="mb-5">
          <p className="kicker">Discover</p>
          <h2 id="like-you" className="font-display mt-2 mb-1 text-[1.7rem] leading-none font-bold tracking-[-0.025em] md:text-[2.2rem]">Vibers like you, anywhere</h2>
          {!tidy && <p className="max-w-2xl text-sm text-ink2">People who share your interests and hashtags, whatever their place or dates. The more you share, the higher they come.</p>}
        </div>
        {!today ? null : likeYou.length === 0 ? (
          <Empty>Add a few interests to your vibe and the people who share them show up here.</Empty>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4" data-all={allLike || undefined}>
            {(allLike ? likeYou : likeYou.slice(0, 8)).map(({ v, shared }) => (
              <PersonCard key={v.id} v={v} line={`${v.status === "local" ? "Local" : "Traveller"} · ${areas[v.area].label} · ${shared.length} in common`} shared={shared} />
            ))}
          </ul>
        )}
        {!allLike && likeYou.length > 8 && (
          <div className="mt-10 flex justify-center">
            <button type="button" className="btn-ghost" onClick={() => setAllLike(true)}>
              Show all {likeYou.length}
            </button>
          </div>
        )}
      </section>
            ) },
          ]}
        />
      ) : (
        <>
      <section aria-labelledby="on-dates">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="on-dates" className="font-display mb-1 text-[1.7rem] leading-none font-bold tracking-[-0.025em] md:text-[2.2rem]">{facts.hasDates ? "Here when you are" : "Here this week"}</h2>
            <p className="text-sm text-ink2">{mine ? `${rangeLabel(mine)} · ${onDates.length} Vibers` : " "}</p>
          </div>
          <div className="flex gap-2" role="group" aria-label="Who">
            {(["all", "visiting", "local"] as Who[]).map((w) => (
              <button key={w} type="button" className="chip" aria-pressed={who === w} onClick={() => setWho(w)}>
                {w === "all" ? "Everyone" : w === "visiting" ? "Travellers" : "Locals"}
              </button>
            ))}
          </div>
        </div>
        {!today ? null : (
          <VibeyFinding watch={`${me.dateFrom ?? ""}|${me.dateTo ?? ""}`}>
        {onDates.length === 0 ? (
          <Empty>Nobody on these dates yet. Try wider dates.</Empty>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4" data-all={all || undefined}>
            {(all ? onDates : onDates.slice(0, 12)).map(({ v, stay, overlap, shared, starter }) => (
              <PersonCard
                key={v.id}
                v={v}
                starter={starter}
                line={stay.kind === "local" ? `Lives in ${areas[v.area].label}` : facts.hasDates ? `Here ${rangeLabel(stay)} · ${overlap} ${overlap === 1 ? "day" : "days"} with you` : `Here ${rangeLabel(stay)}`}
                shared={shared}
              />
            ))}
          </ul>
        )}
        {!all && onDates.length > 12 && (
          <div className="mt-10 flex justify-center">
            <button type="button" className="btn-ghost" onClick={() => setAll(true)}>
              Show all {onDates.length}
            </button>
          </div>
        )}
          </VibeyFinding>
        )}
      </section>
      <section aria-labelledby="in-plans" className="mt-14">
        <h2 id="in-plans" className="font-display mb-1 text-[1.7rem] leading-none font-bold tracking-[-0.025em] md:text-[2.2rem]">In your plans</h2>
        {!tidy && <p className="mb-5 text-sm text-ink2">The people you are already doing something with.</p>}
        {inPlans.length === 0 ? (
          <Empty>
            Join a plan and the people in it show up here. <Link href="/plans" className="link">See quick plans</Link>
          </Empty>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {inPlans.map(({ v, plan }) => (
              <PersonCard key={v.id} v={v} line={`In ${plan}`} />
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="like-you" className="mt-16 border-t-2 border-ink pt-8">
        <div className="mb-5">
          <p className="kicker">Discover</p>
          <h2 id="like-you" className="font-display mt-2 mb-1 text-[1.7rem] leading-none font-bold tracking-[-0.025em] md:text-[2.2rem]">Vibers like you, anywhere</h2>
          {!tidy && <p className="max-w-2xl text-sm text-ink2">People who share your interests and hashtags, whatever their place or dates. The more you share, the higher they come.</p>}
        </div>
        {!today ? null : likeYou.length === 0 ? (
          <Empty>Add a few interests to your vibe and the people who share them show up here.</Empty>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4" data-all={allLike || undefined}>
            {(allLike ? likeYou : likeYou.slice(0, 8)).map(({ v, shared }) => (
              <PersonCard key={v.id} v={v} line={`${v.status === "local" ? "Local" : "Traveller"} · ${areas[v.area].label} · ${shared.length} in common`} shared={shared} />
            ))}
          </ul>
        )}
        {!allLike && likeYou.length > 8 && (
          <div className="mt-10 flex justify-center">
            <button type="button" className="btn-ghost" onClick={() => setAllLike(true)}>
              Show all {likeYou.length}
            </button>
          </div>
        )}
      </section>
        </>
      )}
    </div>
  );
}

function PersonCard({ v, line, shared = [], starter }: { v: Viber; line: string; shared?: string[]; starter?: Starter }) {
  const connection = useDemo((s) => s.connections[v.id]);
  return (
    <li className="flex min-w-0 flex-col">
      <Link href={`/vibers/${v.id}`} className="group block" aria-label={`${v.name}, ${v.role}`}>
        <Cover src={v.photoUrl} className="aspect-[4/5] w-full">
          {v.sample && (
            <span className="absolute top-2 left-2">
              <SampleBadge />
            </span>
          )}
        </Cover>
        <span className="mt-2 block font-display text-[1.15rem] leading-tight font-bold tracking-[-0.02em] group-hover:underline">{firstName(v)}</span>
      </Link>
      <span className="text-sm text-ink2">{v.role}</span>
      <span className="mt-0.5 text-xs text-muted">{line}</span>
      {shared.length > 0 && (
        <span className="mt-2 flex flex-wrap gap-1">
          {shared.slice(0, 3).map((i) => (
            <span key={i} className="inline-flex h-6 items-center rounded-full bg-accent-wash px-2 text-xs text-sage-deep">
              #{(interestById[i]?.label ?? i).replace(/\s+/g, "")}
            </span>
          ))}
        </span>
      )}
      <span className="mt-3">
        {connection === "connected" ? (
          <Link href={`/chats?with=${v.id}`} className="btn-ghost btn-sm w-full" aria-label={`Message ${firstName(v)}`}>Message</Link>
        ) : connection === "requested" ? (
          <span role="status" className="block border border-line2 p-2 text-xs text-ink2">
            <span className="font-semibold text-ink">Requested.</span> You can talk once {firstName(v)} says yes. We&apos;ll suggest a first message in the chat.
          </span>
        ) : connection === "incoming" ? (
          <button type="button" className="btn btn-sm w-full" onClick={() => actions.acceptConnection(v.id)}>Accept</button>
        ) : starter ? (
          <>
            <button type="button" className="btn-ghost btn-sm w-full" onClick={() => actions.requestConnection(v.id)} aria-label={`Connect with ${firstName(v)}`}>
              Connect
            </button>
          </>
        ) : (
          <button type="button" className="btn-ghost btn-sm w-full" onClick={() => actions.requestConnection(v.id)} aria-label={`Connect with ${firstName(v)}`}>
            Connect
          </button>
        )}
      </span>
    </li>
  );
}
