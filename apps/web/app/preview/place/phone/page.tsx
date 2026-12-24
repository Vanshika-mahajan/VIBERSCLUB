import type { Metadata } from "next";
import { PhoneFrame } from "@/features/phone/PhoneFrame";

export const metadata: Metadata = { title: "Place first on a phone" };

/**
 * The place-first experiment inside the phone frame (ARPIT, 2026-12-22: "i want phone preview, and also
 * from start like from the first girl boy page"). Every visit starts over at the pair of Vibers.
 */
export default function PlaceFirstPhonePage() {
  return (
    <PhoneFrame src="/preview/place?again">
      <p style={{ marginTop: 20, maxWidth: 360, fontSize: 14 }}>
        Place first: the start asks only where to. Reload the page to start again from the pair of Vibers.
      </p>
    </PhoneFrame>
  );
}
