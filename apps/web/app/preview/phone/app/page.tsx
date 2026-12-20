import type { Metadata } from "next";
import { ClubHome } from "@/features/club/ClubHome";
import { DailyBox } from "@/features/daily/DailyBox";
import { PhoneBox } from "@/features/phone/PhoneBox";
import { TripBar, TripStart } from "@/features/phone/TripStart";
import { Polished } from "@/features/polish/PolishedHome";

export const metadata: Metadata = { title: "Preview: the club on your phone (app)" };

/**
 * The phone templates ARPIT liked (2026-12-20) added into the full club Home: plan posters, who's in
 * town, the cab chat, hold to join, profile stickers and the night words sit at the top of Your vibe,
 * with every chapter and feature of /preview/daily below. A demo only; /home and /preview are unchanged.
 */
export default function PhonePreviewPage() {
  return (
    <Polished>
      <DailyBox>
        <PhoneBox>
          {/* the trip comes first, over the two Vibers, who then meet and spark into the club (ARPIT, 2026-12-20) */}
          <TripStart />
          <TripBar />
          <ClubHome opening={false} />
        </PhoneBox>
      </DailyBox>
    </Polished>
  );
}
