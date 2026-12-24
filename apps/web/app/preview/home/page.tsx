import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeByWidth } from "@/features/bar/HomeByWidth";
import { DailyBox } from "@/features/daily/DailyBox";
import { PhoneBox } from "@/features/phone/PhoneBox";
import { Polished } from "@/features/polish/PolishedHome";
import { MovedTabs } from "@/features/club/MovedTabs";
import { PlaceFirstProvider } from "@/features/placefirst/PlaceFirst";
import { PlaceStart } from "@/features/placefirst/PlaceStart";
import { NextDemoBox } from "@/features/daily/NextDemo";

export const metadata: Metadata = { title: "Home, next round (demo)" };

/**
 * Demo of the next round (ARPIT, 2026-12-24, "i asked for the demo first"): the same Home as /home plus the
 * new ideas from ARPIT's screens and Mela spread like those screens. /home stays as it is until approved.
 */
export default function HomeNextDemo() {
  return (
    <>
      {/* reads the URL (old ?tab= links), which needs a Suspense boundary for static rendering */}
      <Suspense>
        <MovedTabs />
      </Suspense>
      <NextDemoBox>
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
      </NextDemoBox>
    </>
  );
}
