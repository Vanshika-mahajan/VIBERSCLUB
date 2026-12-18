import type { Metadata } from "next";
import { ClubNow } from "@/features/now/ClubNow";

export const metadata: Metadata = { title: "Club now (preview)" };

/** One screen with the whole club in view (ARPIT, 2026-12-19: "everything is on the screen for the user") */
export default function ClubNowPage() {
  return <ClubNow />;
}
