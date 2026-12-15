import type { Metadata } from "next";
import { TypeWindowIntro } from "@/features/window-intro/TypeWindowIntro";

export const metadata: Metadata = { title: "Intro: type as a window" };

/**
 * ARPIT's new intro for review (2026-12-15, "Type as a window"): the Manali valley seen through the letters
 * of VIBERS CLUB, which grow until the valley fills the screen, then Home. `/` and /intro are unchanged.
 */
export default function IntroWindowPage() {
  return <TypeWindowIntro />;
}
