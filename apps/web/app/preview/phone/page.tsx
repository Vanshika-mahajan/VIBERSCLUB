import type { Metadata } from "next";
import { PhoneFrame } from "@/features/phone/PhoneFrame";

export const metadata: Metadata = { title: "Preview: the club on your phone" };

/**
 * ARPIT (2026-12-20): on a laptop, show the phone version inside a phone, to see how it will look.
 * The phone screen is the real /home at phone width (so whatever goes on the site shows here too; ARPIT, 2026-12-21); on a phone it simply fills the screen.
 */
export default function PhoneFramePage() {
  return <PhoneFrame src="/home" />;
}
