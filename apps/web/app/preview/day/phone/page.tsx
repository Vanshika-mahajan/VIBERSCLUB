import type { Metadata } from "next";
import { PhoneFrame } from "@/features/phone/PhoneFrame";

export const metadata: Metadata = { title: "A day in the club on a phone" };

/** the day demo inside the phone frame; reload to start again at Where to? */
export default function DayPhonePage() {
  return (
    <PhoneFrame src="/preview/day">
      <p style={{ marginTop: 20, maxWidth: 360, fontSize: 14 }}>
        A day in the club, from ARPIT&apos;s screens: Where to?, who&apos;s in Manali, today, a group, a song, the
        chat, the sunset walk and staying in touch. Reload to start again.
      </p>
    </PhoneFrame>
  );
}
