import type { Metadata } from "next";
import { ClubNow } from "@/features/now/ClubNow";

export const metadata: Metadata = { title: "Preview" };

/** The preview Home is Club now (ARPIT, 2026-12-19): the whole club on one screen. The tabs are at /preview/tabs. */
export default function PreviewPage() {
  return <ClubNow />;
}
