import type { Metadata } from "next";
import { PhoneFrame } from "@/features/phone/PhoneFrame";

export const metadata: Metadata = { title: "The club on your phone" };

/**
 * ARPIT (2026-12-21): three places only. /home is the site, /phone is the same /home inside a phone at
 * a real phone's size, /preview is for experiments.
 */
export default function PhonePage() {
  return <PhoneFrame src="/home" />;
}
