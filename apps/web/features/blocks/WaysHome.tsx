"use client";

import { HomeByWidth } from "@/features/bar/HomeByWidth";
import { DailyBox } from "@/features/daily/DailyBox";
import { PhoneBox } from "@/features/phone/PhoneBox";
import { TripStart } from "@/features/phone/TripStart";
import { Polished } from "@/features/polish/PolishedHome";
import { PartsWay } from "./ways";
import { WAYS, type Way } from "./wayList";

/** The same club as /home, with a chapter's blocks handled the chosen way */
export function WaysHome({ way }: { way: string }) {
  const chosen = (way in WAYS ? way : "row") as Way;
  return (
    <PartsWay.Provider value={chosen}>
      <Polished>
        <DailyBox>
          <PhoneBox>
            <TripStart />
            <HomeByWidth />
          </PhoneBox>
        </DailyBox>
      </Polished>
    </PartsWay.Provider>
  );
}
