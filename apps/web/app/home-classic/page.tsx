import type { Metadata } from "next";
import { Suspense } from "react";
import { ClubHome } from "@/features/club/ClubHome";
import { Polished } from "@/features/polish/PolishedHome";
import { CanopyReveal } from "@/features/intro/CanopyReveal";
import { EntryOnHome } from "@/features/entry/EntryOnHome";
import { MovedTabs } from "@/features/club/MovedTabs";

export const metadata: Metadata = { title: "Home (classic)" };

/** the Home before the phone preview went live (2026-12-21), kept until ARPIT says it can go */
export default function ClassicHomePage() {
  return (
    <>
      {/* reads the URL (old ?tab= links), which needs a Suspense boundary for static rendering */}
      <Suspense>
        <MovedTabs />
      </Suspense>
      {/* the /preview polish is the live Home since 2026-12-13 (ARPIT: "push preview to home") */}
      <Polished>
        <ClubHome />
      </Polished>
      {/* only when arriving from the entry: its canopy opens onto Home */}
      <CanopyReveal />
      {/* only when arriving through "/": the door in the clouds, opening onto Home */}
      <EntryOnHome />
    </>
  );
}
