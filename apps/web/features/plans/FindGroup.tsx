"use client";

import Link from "next/link";
import { useStep } from "@/features/daily/NextDemo";
import { Avatar } from "@/components/ui";
import { planPhoto, storyLine } from "@/features/daily/daily";
import { usePlanWhere } from "@/features/placefirst/facts";
import { viberById } from "@/lib/demo/people";
import { type Plan, whenLabel } from "@/lib/demo/plans";

/**
 * Step 1 of ARPIT's screens ("Find a group", 2026-12-24): the open plan with the fewest seats left, as one big
 * card above the Open plans list. The list itself stays exactly as it was.
 */
export function FindGroup({ plan: p, left, now, onMeet }: { plan: Plan; left: number; now: number; onMeet: () => void }) {
  const seat = useStep(2);
  const planWhere = usePlanWhere();
  const faces = [p.hostId, ...p.goingIds];
  const total = p.spots;
  const taken = total - left;
  return (
    <section aria-labelledby="find-group" className="mb-8">
      <p className="kicker">{planWhere(p)} · Today</p>
      <h3 id="find-group" className="mt-2 font-display text-[1.7rem] leading-none font-bold tracking-[-0.025em]">
        Find a group
      </h3>
      <p className="mt-2 text-ink2">Pick a plan that still has room for you.</p>
      <article className="mt-4 border border-ink">
        <div className="relative aspect-[16/9] bg-cover bg-center" style={{ backgroundImage: `url(${planPhoto(p)})` }}>
          <span className="absolute bottom-3 left-3 bg-ivory px-2.5 py-1 text-[0.82rem] font-semibold text-ink">
            {left === 1 ? "1 seat left" : `${left} seats left`}
          </span>
        </div>
        <div className="border-t border-ink bg-accent-wash p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h4 className="font-display text-[1.35rem] leading-tight font-bold tracking-[-0.02em]">{p.title}</h4>
            <span className="shrink-0 text-sm font-semibold">{whenLabel(p.startsAt, now)}</span>
          </div>
          <p className="mt-2 text-ink2">&ldquo;{p.kind === "food" ? "Come hungry. Leave with a table of friends." : storyLine[p.kind]}&rdquo;</p>
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span className="flex -space-x-2" aria-hidden="true">
                {faces.slice(0, 4).map((id) => (
                  <Avatar key={id} name={viberById[id]?.name ?? "Viber"} src={viberById[id]?.photoUrl} size={30} />
                ))}
              </span>
              <span className="text-sm font-semibold">
                {taken} of {total}
              </span>
            </span>
            {seat ? (
              <button type="button" className="btn-ghost btn-sm bg-ivory" onClick={onMeet}>
                Meet them <span aria-hidden="true">↗</span>
              </button>
            ) : (
              <Link href={`/vibers/${p.hostId}`} className="btn-ghost btn-sm bg-ivory">
                Meet them <span aria-hidden="true">↗</span>
              </Link>
            )}
          </div>
        </div>
      </article>
    </section>
  );
}
