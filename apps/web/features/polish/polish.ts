"use client";

import { createContext, useContext } from "react";

/**
 * The Vibers Connect polish (ARPIT, 2026-12-09: "study vibersconnect.com, add its vibe, look more
 * professional, keep every feature"). It only shows on /preview: Home reads this flag, and everywhere
 * else it is off, so the live Home does not change until ARPIT approves.
 */
export const PolishContext = createContext(false);
export const usePolish = () => useContext(PolishContext);

/** a Vibers Connect style eyebrow line and a short, punchy tagline for each chapter's clip */
export const chapterVoice: Record<string, { eyebrow: string; tagline: string }> = {
  "your-vibe": { eyebrow: "Arrive in your own rhythm", tagline: "Your vibe, unfiltered." },
  plans: { eyebrow: "Spontaneous, never sketchy", tagline: "Say when. Find who." },
  "vibers-like-you": { eyebrow: "Strangers, for now", tagline: "Same wavelength, different hometowns." },
  "this-week": { eyebrow: "What's on in Manali", tagline: "Seven days. Zero FOMO." },
  "day-plans": { eyebrow: "Mapped by locals", tagline: "Wander, with a plan." },
  events: { eyebrow: "Only at Vibers Connect verified venues", tagline: "Show up. Vibe out." },
  explore: { eyebrow: "Find your trails", tagline: "Hidden gems, now slightly less hidden." },
  safe: { eyebrow: "We've got your back", tagline: "Roam free. Stay looked after." },
};
