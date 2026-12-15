import type { Metadata } from "next";
import { ReelIntro } from "@/features/window-intro/ReelIntro";

export const metadata: Metadata = { title: "Intro: the story reel" };

/**
 * ARPIT's new intro for review (2026-12-16): a cinematic reel of ARPIT's clips that says what the club is,
 * ending on VIBERS CLUB over the paraglider, then Home. `/` and /intro are unchanged. The first version,
 * the valley seen through the letters (TypeWindowIntro), is one line away.
 */
export default function IntroWindowPage() {
  return <ReelIntro />;
}
