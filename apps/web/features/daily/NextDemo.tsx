"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * ARPIT's screens, added to Home one step at a time (2026-12-24: "i want to add everything one at a time and it
 * should look planned"). Each step shows only at /preview/home until ARPIT approves it.
 * 1 Find a group · 2 Take a seat · 3 Pick a song, say hello · 4 Group chat · 5 Find your group (table card)
 * 6 Vote together · 7 The next plan · 8 Group photo, stay in touch.
 * 9 Your trip, filled in (2026-12-24, "your trip looks empty and incomplete"): the pass back in Your trip, a
 *   "So far" ledger on the trip card, and a way on to more plans under the posters.
 * Earlier extras (Ask Vibey, "Why this one?") and Mela spread like the screens (html[data-demo="next"] in
 * globals.css) are parked: kept in the code, shown nowhere.
 */
export const DEMO_STEP = 9;
/** the steps ARPIT approved, on everywhere */
export const LIVE_STEP = 8;
export const PARKED = 99;

// ARPIT (2026-12-24 8:11 PM IST, "move to /home"): steps 1 to 8 and the group chat changes are approved, so
// they are on everywhere now; /preview/home is the same as /home until the next round. PARKED stays off.
// Step 9 is the next round: /preview/home only.
const NextDemo = createContext(LIVE_STEP);

/** true when the demo has reached this step */
export const useStep = (step: number) => useContext(NextDemo) >= step;
/** the old name: true on the demo at all */
export const useNextDemo = () => useContext(NextDemo) > 0;

export function NextDemoBox({ children }: { children: ReactNode }) {
  return <NextDemo.Provider value={DEMO_STEP}>{children}</NextDemo.Provider>;
}
