"use client";

import s from "./vibey.module.css";

/**
 * Vibey, the Vibers Connect character (ARPIT, 2026-12-09: "I also want Vibey across my website").
 * The pictures are Vibers Connect's own, from vibersconnect.com/media/vibers/vibey/.
 */
export type VibeyPose = "loop" | "campfire" | "gem" | "laptop" | "map" | "tent";

const ALT: Record<VibeyPose, string> = {
  loop: "Vibey sitting on a rock with his backpack, headphones on",
  campfire: "Vibey playing a guitar by a campfire",
  gem: "Vibey looking at an old mossy stone carving through a magnifying glass",
  laptop: "Vibey working on a laptop beside a mug of coffee",
  map: "Vibey reading a trail map with a backpack on",
  tent: "Vibey resting in a tent lit by a lantern",
};

export function Vibey({ pose, says, size = 150, className }: { pose: VibeyPose; says?: string; size?: number; className?: string }) {
  return (
    <figure className={`${s.vibey} ${className ?? ""}`} style={{ width: size }}>
      {/* the headphones pose is an animated loop; the others bob gently */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/vibey/${pose}.webp`} alt={ALT[pose]} className={pose === "loop" ? undefined : s.bob} loading="lazy" draggable={false} />
      {says && (
        <figcaption className={s.says}>
          <span className={s.name}>Vibey</span> {says}
        </figcaption>
      )}
    </figure>
  );
}
