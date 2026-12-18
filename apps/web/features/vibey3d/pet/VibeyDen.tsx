"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { Sheet } from "@/features/plans/Sheet";
import { useDemo } from "@/lib/demo/store";
import { allPlans, isIn, planStatus, usePlansState } from "@/lib/demo/plans";
import type { VibeyPoseName } from "../poses";
import { petMood, WARDROBE, wornOutfit, type PetContext } from "./mood";
import s from "./den.module.css";

const Stage = dynamic(() => import("./VibeyStage"), { ssr: false, loading: () => null });

const LAST_VISIT = "vc-vibey-last-visit";
const OUTFIT = "vc-vibey-outfit";

/**
 * Vibey's den (ARPIT, 2026-12-16: "make vibey like a pet", /preview only). A small gold seal in the
 * top line is his door; he never comes out on his own.
 */
export function VibeyDenButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={`vc-bell ${s.door}`} onClick={() => setOpen(true)} aria-label="Visit Vibey" title="Visit Vibey" data-sound="none">
        <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
          <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="20" cy="20" r="15.5" fill="none" stroke="currentColor" strokeWidth="0.6" />
          {/* his head between two headphone cups */}
          <ellipse cx="20" cy="21" rx="6.2" ry="5.6" fill="currentColor" />
          <rect x="11.2" y="17" width="3.6" height="7.4" rx="1.8" fill="currentColor" />
          <rect x="25.2" y="17" width="3.6" height="7.4" rx="1.8" fill="currentColor" />
          <path d="M13 17.5 Q20 9 27 17.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="17.8" cy="21" r="0.9" fill="var(--color-ink)" />
          <circle cx="22.2" cy="21" r="0.9" fill="var(--color-ink)" />
        </svg>
      </button>
      {open && (
        <Sheet label="Vibey's den" onClose={() => setOpen(false)} width={520}>
          <Den />
        </Sheet>
      )}
    </>
  );
}

function Den() {
  const me = useDemo((x) => x.me);
  const connections = useDemo((x) => x.connections);
  const rsvps = useDemo((x) => x.rsvps);
  const plans = usePlansState();
  // the den only mounts after a tap, so reading the clock and storage here is safe
  const [now] = useState(() => Date.now());
  const [lastVisit] = useState<number | null>(() => {
    const v = Number(localStorage.getItem(LAST_VISIT));
    return v > 0 ? v : null;
  });
  const [picked, setPicked] = useState<string | null>(() => localStorage.getItem(OUTFIT));
  const [woke, setWoke] = useState(false);
  const [hi, setHi] = useState(false);

  useEffect(() => {
    localStorage.setItem(LAST_VISIT, String(now));
  }, [now]);

  const ctx: PetContext = useMemo(() => {
    const list = allPlans(plans, now);
    return {
      now,
      dateFrom: me.dateFrom,
      dateTo: me.dateTo,
      upcomingPlan: list.some((p) => isIn(plans, p) && planStatus(p, now) !== "ended"),
      joinedAPlan: plans.joined.length > 0 || plans.created.length > 0,
      goingToEvent: Object.values(rsvps).includes("going"),
      connected: Object.values(connections).includes("connected"),
      lastVisit: woke ? null : lastVisit,
    };
  }, [plans, now, me.dateFrom, me.dateTo, rsvps, connections, lastVisit, woke]);

  const mood = petMood(ctx);
  const outfit = wornOutfit(picked, ctx);
  const pose: VibeyPoseName = hi ? "wave" : mood.pose;

  useEffect(() => {
    if (!hi) return;
    const t = setTimeout(() => setHi(false), 1800);
    return () => clearTimeout(t);
  }, [hi]);

  const sayHi = () => {
    if (mood.id === "away") setWoke(true);
    else setHi(true);
  };
  const wear = (id: string) => {
    setPicked(id);
    localStorage.setItem(OUTFIT, id);
  };
  const first = me.name.split(" ")[0];

  return (
    <div className={s.den}>
      <p className={s.eyebrow}>Members only</p>
      <h2 className={s.title}>Vibey&rsquo;s den</h2>
      <div className={s.stage}>
        <Stage pose={pose} outfit={outfit} onTap={sayHi} label={`Vibey, ${mood.line}`} />
      </div>
      <p className={s.line} role="status">
        {hi ? `Hi, ${first}.` : mood.line}
      </p>
      <button type="button" className="btn-ghost btn-sm" onClick={sayHi}>
        {mood.id === "away" ? "Wake him" : "Say hi"}
      </button>

      <h3 className={s.h3}>His wardrobe</h3>
      <ul className={s.wardrobe}>
        {WARDROBE.map((w) => {
          const earned = w.earned(ctx);
          return (
            <li key={w.id}>
              <button type="button" className="chip" aria-pressed={outfit === w.id} disabled={!earned} onClick={() => wear(w.id)} aria-describedby={earned ? undefined : `earn-${w.id}`}>
                {w.label}
              </button>
              {!earned && (
                <span id={`earn-${w.id}`} className={s.earn}>
                  {w.earn}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <p className={s.note}>He lives here and never pops up on his own. Drag to turn him, tap to say hi.</p>
    </div>
  );
}
