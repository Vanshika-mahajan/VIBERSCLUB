import type { Metadata } from "next";
import { PhoneFrame } from "@/features/phone/PhoneFrame";

export const metadata: Metadata = { title: "Home, next round (demo) on your phone" };

/** The /preview/home demo inside a phone, like /phone does for /home (ARPIT, 2026-12-24). */
export default function PreviewHomePhonePage() {
  return <PhoneFrame src="/preview/home" />;
}
