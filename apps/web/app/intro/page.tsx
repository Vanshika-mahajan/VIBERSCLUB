import type { Metadata } from "next";
import { PaintedIntro } from "@/features/film/PaintedIntro";

export const metadata: Metadata = { title: "The intro" };

/**
 * The intro, kept aside at /intro (ARPIT, 2026-12-07: the site opens straight on Home; Home links here
 * with "Watch the intro"). Before that it was the first page (ARPIT, 2026-11-20: "real entry and add the music"): the meadow door opens onto the
 * interactive painted intro (features/film/PaintedIntro.tsx): connect with Vibers nearby on the hero's
 * phone, then the paraglider's canopy opens Home. Checkpoint 9, the door opening onto the camp with
 * ARPIT's paraglider, is one line away: render <CampExperiment /> from "@/features/camp/CampExperiment"
 * here instead. Home is at /home.
 */
export default function IntroPage() {
  return <PaintedIntro />;
}
