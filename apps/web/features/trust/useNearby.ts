"use client";

import { useMemo } from "react";
import { useJourney } from "@/lib/demo/journey";
import { areaCell, plansNear } from "@/lib/demo/nearby";
import { nearbyNotes } from "@/lib/demo/notifications";
import { allPlans, isIn, planStatus, usePlansState } from "@/lib/demo/plans";
import { useDemo } from "@/lib/demo/store";
import { useToday } from "@/lib/demo/useToday";

/** my hexagon, the plans near it, and the alerts for them (nothing while alerts are off) */
export function useNearby() {
  const today = useToday();
  const area = useDemo((s) => s.me.area);
  const blocked = useDemo((s) => s.blocked);
  const plansState = usePlansState();
  const { nearby } = useJourney();
  const center = nearby.cell ?? areaCell(area);
  return useMemo(() => {
    if (!today) return { center, near: [], notes: [] };
    const now = today.getTime();
    const plans = allPlans(plansState, now).filter((p) => planStatus(p, now) !== "ended" && !blocked.includes(p.hostId));
    const near = plansNear(plans, center, nearby.rings);
    return { center, near, notes: nearby.on ? nearbyNotes(near, (p) => isIn(plansState, p), now) : [] };
  }, [today, plansState, center, nearby.rings, nearby.on, blocked]);
}
