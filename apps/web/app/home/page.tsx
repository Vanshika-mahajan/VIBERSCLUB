import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeByWidth } from "@/features/bar/HomeByWidth";
import { DailyBox } from "@/features/daily/DailyBox";
import { PhoneBox } from "@/features/phone/PhoneBox";
import { Polished } from "@/features/polish/PolishedHome";
import { CanopyReveal } from "@/features/intro/CanopyReveal";
import { EntryOnHome } from "@/features/entry/EntryOnHome";
import { MovedTabs } from "@/features/club/MovedTabs";
import { PlaceFirstProvider } from "@/features/placefirst/PlaceFirst";
import { PlaceStart } from "@/features/placefirst/PlaceStart";

export const metadata: Metadata = { title: "Home" };

/**
 * ARPIT (2026-12-21, "push preview to being the actual"): Home is now what /preview/phone/app was:
 * the trip question over the two Vibers, then the club in Mela colours with the phone templates,
 * Today in the club, the trip group chat and every chapter. The Home before this is at /home-classic.
 * Since 2026-12-21 5:45 AM IST: on a phone the club runs with the bottom bar (HomeByWidth); /phone
 * shows it inside a phone.
 * ARPIT (2026-12-24, "push this demo to home"): the start is place first (was /preview/place): where to,
 * where in Manali, how sure; dates come later, when something needs them. TripStart is kept, unused here.
 */
export default function HomePage() {
  return (
    <>
      {/* reads the URL (old ?tab= links), which needs a Suspense boundary for static rendering */}
      <Suspense>
        <MovedTabs />
      </Suspense>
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
      {/* only when arriving from the entry: its canopy opens onto Home */}
      <CanopyReveal />
      {/* only when arriving through "/": the door in the clouds, opening onto Home */}
      <EntryOnHome />
    </>
  );
}
