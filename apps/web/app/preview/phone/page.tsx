import type { Metadata } from "next";
import { PhoneFrame } from "@/features/phone/PhoneFrame";

export const metadata: Metadata = { title: "Preview: the club on your phone" };

/**
 * ARPIT (2026-12-20): on a laptop, show the phone version inside a phone, to see how it will look.
 * The phone screen was the real /home at phone width (ARPIT, 2026-12-21); since 5:37 AM IST that day it
 * is the bottom-bar version from /preview/bar ("push /bar to /phone"). On a phone it fills the screen.
 */
export default function PhoneFramePage() {
  return <PhoneFrame src="/preview/bar/app" />;
}
