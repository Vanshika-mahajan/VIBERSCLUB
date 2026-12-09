"use client";

import { ClubHome } from "@/features/club/ClubHome";
import { PolishContext } from "./polish";

/** the live Home, every feature the same, with the Vibers Connect polish switched on */
export function PolishedHome() {
  return (
    <PolishContext.Provider value={true}>
      <div className="vc-polish">
        <ClubHome />
      </div>
    </PolishContext.Provider>
  );
}
