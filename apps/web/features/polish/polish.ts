"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext } from "react";

/**
 * The Vibers Connect polish (ARPIT, 2026-12-09: "study vibersconnect.com, add its vibe, look more
 * professional, keep every feature"). It only shows on /preview: Home reads this flag, and everywhere
 * else it is off, so the live Home does not change until ARPIT approves.
 */
export const PolishContext = createContext(false);
export const usePolish = () => useContext(PolishContext);

/**
 * The polish went live on 2026-12-13 (ARPIT: "push preview to home"), so links pick /preview or
 * the live route by where you are, not by the polish flag.
 */
export const useInPreview = () => (usePathname() ?? "").startsWith("/preview");

/**
 * Each chapter's voice, after vibersconnect.com: a tiny eyebrow and a punchy tagline over the clip,
 * then a centred two-tone heading (a bold first half, a softer second half) and a quiet subline.
 */
import type { VibeyScene } from "./Vibey";

export type Voice = { eyebrow: string; tagline: string; lead: string; soft: string; sub: string; vibey: VibeyScene; says: string };
export const chapterVoice: Record<string, Voice> = {
  "your-vibe": {
    eyebrow: "Arrive in your own rhythm",
    tagline: "Your vibe, unfiltered.",
    lead: "Yes, this is the club",
    soft: "you were looking for.",
    sub: "Tell us your vibe and your dates. We bring the people, the plans and the places.",
    vibey: "glide",
    says: "Chai on a rock, waiting for your people.",
  },
  plans: {
    eyebrow: "Spontaneous, never sketchy",
    tagline: "Say when. Find who.",
    lead: "Small plans,",
    soft: "big evenings.",
    sub: "A café at four, a sunset at six. Post it, and Vibers nearby say yes.",
    vibey: "host",
    says: "Posted a bonfire plan. Three yeses already.",
  },
  "vibers-like-you": {
    eyebrow: "Strangers, for now",
    tagline: "Same wavelength, different hometowns.",
    lead: "Your people are",
    soft: "already here.",
    sub: "Vibers on your dates first, then everyone who shares your interests.",
    vibey: "wave",
    says: "Hi! Same vibe? Let's say hi properly.",
  },
  "this-week": {
    eyebrow: "What's on in Manali",
    tagline: "Seven days. Zero FOMO.",
    lead: "Open now,",
    soft: "and opening soon.",
    sub: "Everything happening this week, one tap from your plan.",
    vibey: "week",
    says: "Flipped through the whole week. Saturday looks fun.",
  },
  "day-plans": {
    eyebrow: "Mapped by locals",
    tagline: "Wander, with a plan.",
    lead: "A day that",
    soft: "plans itself.",
    sub: "Mornings, trails and cafés, put in order by people who live here.",
    vibey: "trail",
    says: "Drew the route. Snacks are your job.",
  },
  events: {
    eyebrow: "Only at Vibers Connect verified venues",
    tagline: "Show up. Vibe out.",
    lead: "Venues with soul,",
    soft: "staff who show up.",
    sub: "Every event happens at a Vibers Connect verified property.",
    vibey: "gig",
    says: "Verified venue, so I can actually dance.",
  },
  explore: {
    eyebrow: "Find your trails",
    tagline: "Hidden gems, now slightly less hidden.",
    lead: "Places worth",
    soft: "the detour.",
    sub: "Locals' spots, posts like yours and verified stays to meet in.",
    vibey: "seek",
    says: "Binoculars out. Spotted a hidden gem.",
  },
  safe: {
    eyebrow: "We've got your back",
    tagline: "Roam free. Stay looked after.",
    lead: "Roam free,",
    soft: "stay looked after.",
    sub: "Verified places answer for their guests. Flags keep the club kind.",
    vibey: "camp",
    says: "Lantern on. Vibe safe.",
  },
};

/**
 * The AI-slop pass, tried on /preview only (ARPIT, 2026-12-15: "try them on preview"): one natural
 * line in place of each clipped "X. Y." line, and no "real". Keyed by the live copy, so /home keeps it.
 */
const PREVIEW_COPY: Record<string, string> = {
  "Say when. Find who.": "Post a plan and see who turns up.",
  "Seven days. Zero FOMO.": "A whole week of reasons to leave your room.",
  "Show up. Vibe out.": "Come for the music, stay for whoever is next to you.",
  "Roam free. Stay looked after.": "Roam as far as you like, we keep an eye out.",
  "No bios. Just vibes.": "Skip the bio and show us your vibe.",
  "They said hi. Say yes back.": "Someone said hi, so say it back.",
  "Tell us when. We'll find who.": "Tell us your dates and we find your people.",
  "Close enough to walk. Fun enough to go.": "Close enough to walk to, fun enough to bother.",
  "Spots left. Strangers welcome.": "There is room left, and strangers are welcome.",
  "Real venues, staff who show up.": "Proper venues, with staff who show up.",
  "Real people, checked. No ghosts, no bots, no weird vibes.": "Every Viber is checked, so no ghosts, bots or weird vibes.",
};
/** the copy for this screen: the preview's rewrite on /preview, the live line everywhere else */
export function useCopy() {
  const preview = useInPreview();
  return (line: string) => (preview ? (PREVIEW_COPY[line] ?? line) : line);
}
