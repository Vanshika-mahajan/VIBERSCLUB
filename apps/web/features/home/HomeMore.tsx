"use client";

import { Suspense, useState, type ReactNode } from "react";
import { FlagSheet } from "@/features/trust/FlagSheet";
import { StaySafe } from "@/features/trust/StaySafe";
import { Events } from "@/features/club/Events";
import { CommunityFromDoor } from "@/features/club/MovedTabs";
import s from "@/features/club/club.module.css";
import { OnYourDates } from "@/features/connect/OnYourDates";
import { ExploreHub } from "@/features/explore/ExploreHub";
import { PlansScreen } from "@/features/plans/PlansScreen";
import { Chapter } from "./Chapter";

/**
 * Quick plans (II) and chapters VI to VIII of Home: Discover (Vibers on your dates, then the community), Events
 * and Explore, so the club reads as one issue you can scroll through. Each still has its own page
 * (/discover, /events, /explore) for links from elsewhere.
 */
export type MorePart = "plans" | "vibers-like-you" | "events" | "explore" | "safe";

export function HomeMore({
  only,
  opener,
}: {
  /** just this chapter (Home's tabs) */
  only?: MorePart;
  /** draws a chapter's opener in place of its illustration */
  opener?: (id: MorePart, n: string, title: string) => ReactNode;
} = {}) {
  const show = (id: MorePart) => !only || only === id;
  const open = (id: MorePart, n: string, title: string, img: string, y: number) =>
    opener ? opener(id, n, title) : <Chapter n={n} title={title} img={img} y={y} />;
  return (
    <>
      {show("plans") && (
        <section id="plans" aria-label="Quick plans" className="mt-16 scroll-mt-4 md:mt-24">
          {open("plans", "II", "Quick plans", "/home/chapter-vibers.webp", 0.5)}
          <PlansScreen inline />
        </section>
      )}

      {show("vibers-like-you") && (
      <section
        id="vibers-like-you"
        aria-label="Vibers like you"
        className="mt-16 scroll-mt-4 md:mt-24"
      >
        {open("vibers-like-you", "III", "Vibers like you", "/home/chapter-discover.webp", 0.55)}
        <OnYourDates inline />
        <section
          id="community"
          aria-label="Community"
          className={`${s.club} ${s.night} scroll-mt-6 pt-10`}
        >
          {/* reads the URL (a vibe from the door), which needs a Suspense boundary for static rendering */}
          <Suspense>
            <CommunityFromDoor />
          </Suspense>
        </section>
      </section>
      )}

      {show("events") && (
      <section
        id="events"
        aria-label="Events"
        className={`${s.club} mt-16 scroll-mt-4 md:mt-24`}
      >
        {open("events", "VI", "Events", "/home/chapter-events.webp", 0.55)}
        <Events />
      </section>
      )}

      {show("explore") && (
      <section
        id="explore"
        aria-label="Explore"
        className="mt-16 scroll-mt-4 md:mt-24"
      >
        {open("explore", "VII", "Explore", "/home/chapter-explore.webp", 0.4)}
        <Suspense>
          <ExploreHub inline />
        </Suspense>
      </section>
      )}
      {show("safe") && (
        <section id="safe" aria-label="Stay safe" className="mt-16 scroll-mt-4 md:mt-24">
          {open("safe", "VIII", "Stay safe", "/home/sections/safe-trail.webp", 0.5)}
          <SafeChapter />
        </section>
      )}
    </>
  );
}

/** Stay safe (ARPIT, 2026-12-09): how flags work, and Raise a flag */
function SafeChapter() {
  const [flagging, setFlagging] = useState(false);
  return (
    <>
      <StaySafe onFlag={() => setFlagging(true)} />
      {flagging && <FlagSheet onClose={() => setFlagging(false)} />}
    </>
  );
}
