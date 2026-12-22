import type { Metadata } from "next";
import { HomeByWidth } from "@/features/bar/HomeByWidth";
import { DailyBox } from "@/features/daily/DailyBox";
import { PhoneBox } from "@/features/phone/PhoneBox";
import { Polished } from "@/features/polish/PolishedHome";
import { PlaceFirstProvider } from "@/features/placefirst/PlaceFirst";
import { PlaceStart } from "@/features/placefirst/PlaceStart";

export const metadata: Metadata = { title: "Place first" };

/**
 * Experiment (ARPIT, 2026-12-22): the club starts with the place only. Same Home as /home, but the
 * start asks "Where to?" and dates come later, when Connect, the group chat or a plan needs them.
 * /home is unchanged. /preview/place?again starts over.
 */
export default function PlaceFirstPage() {
  return (
    <Polished>
      <DailyBox>
        <PhoneBox>
          <PlaceFirstProvider>
            <PlaceStart />
            <HomeByWidth />
          </PlaceFirstProvider>
        </PhoneBox>
      </DailyBox>
    </Polished>
  );
}
