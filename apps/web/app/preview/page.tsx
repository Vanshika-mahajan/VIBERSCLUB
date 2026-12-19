import type { Metadata } from "next";
import { ClubHome } from "@/features/club/ClubHome";
import { Polished } from "@/features/polish/PolishedHome";

export const metadata: Metadata = { title: "Preview" };

/**
 * The preview Home is the live Home exactly, with ARPIT's chosen colours (Mela by day, Mela Nights by
 * night) and only what ARPIT asked for on top: Live club, chapters locked on phones too, nothing folds.
 * (2026-12-20: ARPIT asked only for the palette; Club now changed the look, so it is gone from here.)
 */
export default function PreviewPage() {
  return (
    <Polished>
      <ClubHome />
    </Polished>
  );
}
