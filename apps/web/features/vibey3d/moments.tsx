"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Empty } from "@/components/ui";
import { useInPreview } from "@/features/polish/polish";
import type { VibeyFrame } from "./VibeyMini";
import type { VibeyPoseName } from "./poses";
import type { VibeyOutfitName } from "./wardrobe";
import c from "./covers.module.css";

/*
 * Vibey's three moments on the site (ARPIT, 2026-12-13, ideas 1 and 2; the corner cheer was removed: "i dont want vibey here"), on /preview only:
 *   loading  - he reads the map while Discover finds Vibers on your dates
 *   empty    - sleepy, in the Cozy sweater, beside a nudge
 * Calm on purpose: he moves only when something happens. three.js loads only when he shows.
 */

const Mini = dynamic(() => import("./VibeyMini").then((m) => m.VibeyMini), {
  ssr: false,
  loading: () => <div style={{ width: 0, height: 0 }} />,
});

/** an empty screen; on /preview Vibey dozes above the nudge */
export function VibeyEmpty({ children, quiet = "Quiet here." }: { children: ReactNode; quiet?: string }) {
  const preview = useInPreview();
  if (!preview) return <Empty>{children}</Empty>;
  return (
    <div className="flex flex-col items-center gap-1 rounded-[2px] border border-dashed border-line2 px-6 pt-4 pb-8 text-center text-muted">
      <Mini pose="sleepy" outfit="cozy" size={128} frame="sit" />
      <p className="font-display text-lg font-bold text-ink">{quiet}</p>
      <div>{children}</div>
    </div>
  );
}

/**
 * Discover's search moment: on /preview, Vibey reads the map for a beat whenever your dates change
 * (the API call will sit here once Discover is real). Shows `children` once he is done.
 */
export function VibeyFinding({ watch, children }: { watch: string; children: ReactNode }) {
  const preview = useInPreview();
  // the dates he has finished looking up; while they differ from `watch`, he is still reading
  const [done, setDone] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const timer = useRef(0);
  const look = useRef(() => {});
  // he only starts reading once you can see him (the chapter may open folded)
  useEffect(() => {
    look.current = () => {
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setDone(watch), 1400);
    };
    if (seen.current) look.current();
  }, [watch]);
  const busy = preview && done !== watch;
  useEffect(() => {
    const el = box.current;
    if (!busy || !el) return;
    const io = new IntersectionObserver(([e]) => {
      seen.current = e.isIntersecting;
      if (e.isIntersecting) look.current();
    });
    io.observe(el);
    return () => io.disconnect();
  }, [busy]);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!busy) return <>{children}</>;
  return (
    <div ref={box} role="status" className="flex items-center gap-4 border border-line2 px-5 py-4">
      <Mini pose="map" size={112} />
      <p className="text-ink2">
        <span className="block font-display text-lg font-bold text-ink">Checking the map…</span>
        Finding Vibers on your dates.
      </p>
    </div>
  );
}

/* ---------- premium uses (ARPIT, 2026-12-15: "better use of vibey ... premium") ---------- */

type Plate = { pose: VibeyPoseName; outfit: VibeyOutfitName; frame?: VibeyFrame; caption: string };

/** each chapter's cover portrait: Vibey dressed for that part of the trip */
const PLATES: Record<string, Plate> = {
  "your-vibe": { pose: "hello", outfit: "hoodie", caption: "Vibey in the maroon hoodie" },
  plans: { pose: "coffee", outfit: "cafe", caption: "Vibey, café host, coffee in hand" },
  "vibers-like-you": { pose: "wave", outfit: "cozy", caption: "Vibey in the cozy sweater, saying hi" },
  "this-week": { pose: "think", outfit: "date", caption: "Vibey in date night navy" },
  "day-plans": { pose: "map", outfit: "kullu", caption: "Vibey in a Kullu cap, reading the trail" },
  events: { pose: "campfire", outfit: "campfire", frame: "sit", caption: "Vibey by the fire, marshmallow up" },
  explore: { pose: "photo", outfit: "winter", caption: "Vibey in winter knits, camera ready" },
  safe: { pose: "hello", outfit: "biker", caption: "Vibey, helmet off, home safe" },
};

/**
 * A chapter's cover portrait on /preview: a studio still of Vibey on a quiet ground, with a
 * magazine plate caption. He turns slowly as the chapter scrolls past, nothing more.
 */
export function VibeyCover({ chapter, n }: { chapter: string; n: string }) {
  const preview = useInPreview();
  const plate = PLATES[chapter];
  if (!preview || !plate) return null;
  return (
    <figure className={c.plate}>
      <div className={c.studio}>
        <Mini pose={plate.pose} outfit={plate.outfit} frame={plate.frame ?? "full"} size="100%" far={1.4} look={0.75} drift />
      </div>
      <figcaption className={c.caption}>
        <span className={c.plateNo}>Plate {n}</span> {plate.caption}
      </figcaption>
    </figure>
  );
}

/** the gold seal on the members' card (/preview only): a foil Vibey that turns toward your pointer */
export function VibeySeal() {
  const preview = useInPreview();
  if (!preview) return null;
  return (
    <div className={c.seal} aria-hidden="true">
      <svg className={c.sealRing} viewBox="0 0 100 100">
        <defs>
          <path id="vibey-seal-arc" d="M50 50 m-39 0 a39 39 0 1 1 78 0 a39 39 0 1 1 -78 0" />
        </defs>
        <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="50" cy="50" r="32" fill="none" stroke="currentColor" strokeWidth="0.8" />
        <text>
          <textPath href="#vibey-seal-arc">VIBERS CLUB · CHECKED MEMBER · 2026 ·</textPath>
        </text>
      </svg>
      <Mini pose="hello" outfit="hoodie" frame="bust" size="70%" far={1.15} tilt gold className={c.sealVibey} />
    </div>
  );
}

/** on /preview, a chapter heading sits beside its cover portrait; elsewhere the heading alone */
export function VibeyCoverRow({ chapter, n, children }: { chapter: string; n: string; children: ReactNode }) {
  const preview = useInPreview();
  if (!preview || !PLATES[chapter]) return <>{children}</>;
  return (
    <div className={c.coverRow}>
      <VibeyCover chapter={chapter} n={n} />
      <div>{children}</div>
    </div>
  );
}
