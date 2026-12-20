import type { Metadata } from "next";
import { PhoneFrame } from "@/features/phone/PhoneFrame";

export const metadata: Metadata = { title: "Preview: chapters as the bottom bar" };

/** the bottom-bar demo inside the phone frame, as /preview/phone shows /home */
export default function BarFramePage() {
  return <PhoneFrame src="/preview/bar/app" />;
}
