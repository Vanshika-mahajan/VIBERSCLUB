/**
 * Place first, dates when they matter (ARPIT, 2026-12-22, demo at /preview/place). While that demo
 * is on screen it registers these two hooks; everywhere else they stay null and nothing changes.
 * - `hold`: an action that needs dates (Connect) asks for them first, then runs once they're in.
 * - `fill`: joining a plan or an event on a known day sets the trip's dates from it.
 * Kept free of imports so the store and the plans store can both call it.
 */
export const dateGate: {
  hold: null | ((why: "connect", then: () => void) => boolean);
  /** `place` is where the plan or event is, so a looker who joins gets that place too */
  fill: null | ((day: Date, label: string, place?: string) => void);
} = { hold: null, fill: null };
