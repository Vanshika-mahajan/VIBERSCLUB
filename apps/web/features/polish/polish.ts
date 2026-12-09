"use client";

import { createContext, useContext } from "react";

/**
 * The Vibers Connect polish (ARPIT, 2026-12-09: "study vibersconnect.com, add its vibe, look more
 * professional, keep every feature"). It only shows on /preview: Home reads this flag, and everywhere
 * else it is off, so the live Home does not change until ARPIT approves.
 */
export const PolishContext = createContext(false);
export const usePolish = () => useContext(PolishContext);

/**
 * Each chapter's voice, after vibersconnect.com: a tiny eyebrow and a punchy tagline over the clip,
 * then a centred two-tone heading (a bold first half, a softer second half) and a quiet subline.
 */
import type { VibeyPose } from "./Vibey";

export type Voice = { eyebrow: string; tagline: string; lead: string; soft: string; sub: string; vibey: VibeyPose; says: string };
export const chapterVoice: Record<string, Voice> = {
  "your-vibe": {
    eyebrow: "Arrive in your own rhythm",
    tagline: "Your vibe, unfiltered.",
    lead: "Yes, this is the club",
    soft: "you were looking for.",
    sub: "Tell us your vibe and your dates. We bring the people, the plans and the places.",
    vibey: "loop",
    says: "Hi, I'm Vibey. Tell me your vibe, I'll bring the people.",
  },
  plans: {
    eyebrow: "Spontaneous, never sketchy",
    tagline: "Say when. Find who.",
    lead: "Small plans,",
    soft: "big evenings.",
    sub: "A café at four, a sunset at six. Post it, and Vibers nearby say yes.",
    vibey: "campfire",
    says: "I bring the guitar. You bring the marshmallows.",
  },
  "vibers-like-you": {
    eyebrow: "Strangers, for now",
    tagline: "Same wavelength, different hometowns.",
    lead: "Your people are",
    soft: "already here.",
    sub: "Vibers on your dates first, then everyone who shares your interests.",
    vibey: "loop",
    says: "Same playlist energy, different hometowns.",
  },
  "this-week": {
    eyebrow: "What's on in Manali",
    tagline: "Seven days. Zero FOMO.",
    lead: "Open now,",
    soft: "and opening soon.",
    sub: "Everything happening this week, one tap from your plan.",
    vibey: "laptop",
    says: "I checked the whole week. You're welcome.",
  },
  "day-plans": {
    eyebrow: "Mapped by locals",
    tagline: "Wander, with a plan.",
    lead: "A day that",
    soft: "plans itself.",
    sub: "Mornings, trails and cafés, put in order by people who live here.",
    vibey: "map",
    says: "I folded the map wrong. The plan is still right.",
  },
  events: {
    eyebrow: "Only at Vibers Connect verified venues",
    tagline: "Show up. Vibe out.",
    lead: "Venues with soul,",
    soft: "staff who show up.",
    sub: "Every event happens at a Vibers Connect verified property.",
    vibey: "campfire",
    says: "Verified venue, so I can actually relax.",
  },
  explore: {
    eyebrow: "Find your trails",
    tagline: "Hidden gems, now slightly less hidden.",
    lead: "Places worth",
    soft: "the detour.",
    sub: "Locals' spots, posts like yours and verified stays to meet in.",
    vibey: "gem",
    says: "Found a secret spot. Telling only you.",
  },
  safe: {
    eyebrow: "We've got your back",
    tagline: "Roam free. Stay looked after.",
    lead: "Roam free,",
    soft: "stay looked after.",
    sub: "Verified places answer for their guests. Flags keep the club kind.",
    vibey: "tent",
    says: "Lantern on, door zipped, vibe safe.",
  },
};
