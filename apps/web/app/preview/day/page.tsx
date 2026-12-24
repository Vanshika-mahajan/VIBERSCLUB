import type { Metadata } from "next";
import { DayOut } from "@/features/dayout/DayOut";

export const metadata: Metadata = { title: "A day in the club" };

/** ARPIT's 14 pink and mint screens as one clickable day (2026-12-24). /home is unchanged. */
export default function DayPage() {
  return <DayOut />;
}
