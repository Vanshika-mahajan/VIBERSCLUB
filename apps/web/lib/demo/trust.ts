/**
 * Safety and plan rules for the simplified Home (/home-v2), as ARPIT set them on 2026-12-09.
 * Pure functions, so the API can copy them one for one and the tests can pin them down.
 *
 * Joining a plan (updated 2026-12-09): each host has an "I approve who joins" switch.
 * - It starts on for a woman and off for a man or someone who prefers not to say; anyone can change it.
 * - On: people ask, and the host approves. There is no reject button; anyone not approved simply is
 *   not added, and nobody is told no.
 * - Off: open, anyone can join.
 *
 * Flags, when someone causes a nuisance at a place or a plan:
 * - Verified place (Vibers Connect) + the person is a Viber: the place has the final say. Staff come
 *   to the Viber who raised it and deal with it. If the place confirms it and it is not settled, the
 *   flag goes straight to red, which bans the Viber, whatever flags they had before.
 * - Verified place + the person is not a Viber: a ticket that Vibers Club tracks; how the place
 *   handled it goes on the place's record.
 * - Unverified place + the person is a Viber: a yellow flag, then orange, then red (ban). The three
 *   must come from three different people, at least a day apart.
 * - Unverified place + the person is not a Viber: Vibers Club cannot step in. That gap is why
 *   verified places matter.
 * - A settled dispute (an apology accepted) withdraws the flag. A banned Viber can appeal.
 * - Flags stay hidden on a profile until one is red.
 */

export type Gender = "woman" | "man" | "unsaid";

export const genderLabel: Record<Gender, string> = { woman: "Woman", man: "Man", unsaid: "Prefer not to say" };
export type JoinRule = "approve" | "open";

/** the switch's starting position: on for a woman, off otherwise */
export const approvesByDefault = (g: Gender) => g === "woman";
/** a host's rule: their own choice if they made one, else the default for who they are */
export const joinRule = (host: Gender, approves?: boolean | null): JoinRule => ((approves ?? approvesByDefault(host)) ? "approve" : "open");

export const joinRuleText: Record<JoinRule, { short: string; long: string }> = {
  approve: { short: "She picks who joins", long: "The host approves each person. Ask to join and you are in once she approves." },
  open: { short: "Open, anyone can join", long: "Tap Join and you are in." },
};

export type Level = "none" | "yellow" | "orange" | "red";

export type Report = {
  /** who raised it, so the same person cannot count twice */
  by: string;
  /** when, ms since epoch */
  at: number;
  /** settled, for example after an apology was accepted */
  withdrawn?: boolean;
};

/** the least time between two reports that both count towards the ladder */
export const DAY = 86_400_000;

/**
 * The flags that count at unverified places: one per person, at least a day after the last one that
 * counted, and none that were withdrawn.
 */
export function countedReports(reports: Report[]): Report[] {
  const counted: Report[] = [];
  for (const r of [...reports].filter((x) => !x.withdrawn).sort((a, b) => a.at - b.at)) {
    if (counted.some((c) => c.by === r.by)) continue;
    const last = counted[counted.length - 1];
    if (last && r.at - last.at < DAY) continue;
    counted.push(r);
  }
  return counted;
}

const ladder: Level[] = ["none", "yellow", "orange", "red"];

/** a Viber's level from unverified reports, plus a red from a verified place if there is one */
export function levelOf({ unverified = [], verifiedRed = false }: { unverified?: Report[]; verifiedRed?: boolean }): Level {
  if (verifiedRed) return "red";
  return ladder[Math.min(3, countedReports(unverified).length)];
}

export const isBanned = (l: Level) => l === "red";
/** what a profile shows: nothing until red */
export const shownOnProfile = (l: Level): Level => (l === "red" ? "red" : "none");

export type Place = { verified: boolean };
/** who is causing trouble; "unknown" when you can't tell (ARPIT, 2026-12-09) */
export type Offender = "viber" | "not-viber" | "unknown";

export type Step = { who: string; text: string };
export type Outcome = { title: string; tone: "safe" | "ladder" | "ticket" | "gap"; steps: Step[]; ifSettled?: string };

/** what happens after a Viber raises a flag, in plain words, for the four cases (plus "I don't know") */
export function whatHappens(place: Place, offender: Offender): Outcome {
  if (offender === "unknown")
    return place.verified
      ? {
          title: "The place finds out who it is",
          tone: "safe",
          steps: [
            { who: "You", text: "Raise a flag from the app. You don't need to know who it is." },
            { who: "Place staff", text: "Come to you, make sure you are okay, and find out who the person is." },
            { who: "If it's a Viber", text: "The place checks what happened. If confirmed and not settled, the Viber is banned straight away." },
            { who: "If not", text: "Vibers Club opens a ticket, and how the place handled it goes on the place's record." },
          ],
          ifSettled: "If it is settled, for example they apologise and you accept, the flag is withdrawn.",
        }
      : {
          title: "We keep it on record for now",
          tone: "ticket",
          steps: [
            { who: "You", text: "Raise a flag from the app. You don't need to know who it is." },
            { who: "Vibers Club", text: "Keeps your flag privately, with the place and the time." },
            { who: "If you find out", text: "Add the person later. If it's a Viber, the flag joins their ladder: yellow, orange, then red." },
            { who: "Right now", text: "Move somewhere safe and call the local police on 112 if you are in danger." },
          ],
        };
  if (place.verified && offender === "viber")
    return {
      title: "The place handles it, and can ban",
      tone: "safe",
      steps: [
        { who: "You", text: "Raise a flag from the app." },
        { who: "Place staff", text: "Come to you, make sure you are okay, and speak to the person." },
        { who: "Place", text: "Checks what happened and tries to settle it." },
        { who: "If confirmed and not settled", text: "Red flag: the Viber is banned from Vibers Club straight away, whatever flags they had before." },
      ],
      ifSettled: "If it is settled, for example they apologise and you accept, the flag is withdrawn.",
    };
  if (place.verified)
    return {
      title: "A ticket that Vibers Club follows",
      tone: "ticket",
      steps: [
        { who: "You", text: "Raise a flag from the app." },
        { who: "Place staff", text: "Come to you and deal with the person, who is not on Vibers Club." },
        { who: "Vibers Club", text: "Opens a ticket and follows it until it is closed." },
        { who: "Place record", text: "How the place handled it shows on the place's page, for everyone choosing where to go." },
      ],
    };
  if (offender === "viber")
    return {
      title: "A flag on the ladder",
      tone: "ladder",
      steps: [
        { who: "You", text: "Raise a flag from the app." },
        { who: "Vibers Club", text: "Adds a flag to that Viber: yellow first, then orange, then red." },
        { who: "Three flags", text: "Red means a ban. The three must come from three different people, at least a day apart, so one person alone can never ban anyone." },
        { who: "Their profile", text: "Shows nothing until red." },
      ],
      ifSettled: "If it is settled, for example they apologise and you accept, the flag is withdrawn.",
    };
  return {
    title: "Vibers Club cannot step in here",
    tone: "gap",
    steps: [
      { who: "You", text: "The place is not verified and the person is not on Vibers Club, so nobody in the club can act on it." },
      { who: "What to do", text: "Move somewhere safe and call the local police on 112 if you are in danger." },
      { who: "Next time", text: "Choose verified places. Their staff come to you, and every case is tracked." },
    ],
  };
}

export const levelLabel: Record<Level, string> = { none: "No flags", yellow: "Yellow flag", orange: "Orange flag", red: "Red flag, banned" };
