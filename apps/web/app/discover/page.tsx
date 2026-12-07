import type { Metadata } from "next";
import { Suspense } from "react";
import s from "@/features/club/club.module.css";
import { CommunityFromDoor } from "@/features/club/MovedTabs";
import { OnYourDates } from "@/features/connect/OnYourDates";

export const metadata: Metadata = { title: "Discover Vibers" };

/**
 * Discover without swiping (ARPIT, 2026-12-07): Vibers on your dates and in your plans, one Connect
 * button; then the community gallery. The thought sphere (DiscoverScreen) is kept but no longer routed.
 */
export default function DiscoverPage() {
  return (
    <>
      <OnYourDates />
      <section id="community" aria-label="Community" className={`${s.club} ${s.night} scroll-mt-6 pt-10`}>
        <Suspense>
          <CommunityFromDoor />
        </Suspense>
      </section>
    </>
  );
}
