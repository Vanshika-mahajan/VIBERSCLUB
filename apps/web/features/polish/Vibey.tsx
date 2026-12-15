"use client";

import type { ReactNode } from "react";
import s from "./vibey.module.css";
import { chapterVoice, usePolish } from "./polish";
import type { HomeTabId } from "@/features/home/tabs/sections";

/**
 * Vibey on Vibers Club. Vibers Connect's Vibey in the club's own poses (ARPIT made the eight poses from
 * Vibey's own pictures, 2026-12-10; cut out to public/vibey/pose-*.webp). Each pose moves as a whole
 * character, with small extras. Your vibe (glide) plays Vibers Connect's own animated Vibey, sipping on a rock
 * (ARPIT, 2026-12-10); the others have small extras around him: steam, +1s, greetings, notes, glints, lantern glow.
 */
export type VibeyScene = "glide" | "host" | "wave" | "week" | "trail" | "gig" | "seek" | "camp";

const ART: Record<VibeyScene, { src: string; alt: string }> = {
  glide: { src: "loop", alt: "Vibey sitting on a rock, sipping from his mug" },
  host: { src: "host", alt: "Vibey holding up a +1 sign" },
  wave: { src: "wave", alt: "Vibey waving hello with a big smile" },
  week: { src: "week", alt: "Vibey flipping a desk calendar to December" },
  trail: { src: "trail", alt: "Vibey walking with a trekking pole and a map" },
  gig: { src: "gig", alt: "Vibey dancing in his headphones" },
  seek: { src: "seek", alt: "Vibey looking through binoculars" },
  camp: { src: "camp", alt: "Vibey holding a glowing lantern" },
};

/** ARPIT, 2026-12-13: "remove the Vibey". One switch turns him off everywhere; flip it to bring him back. */
export const SHOW_VIBEY = false;

export function Vibey({ scene, says, size = 190, className }: { scene: VibeyScene; says?: string; size?: number; className?: string }) {
  if (!SHOW_VIBEY) return null;
  return (
    <figure className={`${s.vibey} ${className ?? ""}`} style={{ width: size }}>
      <div className={`${s.stage} ${s[scene]}`}>
        {scene === "camp" && <span className={s.glow} aria-hidden="true" />}
        <div className={s.art} role="img" aria-label={ART[scene].alt}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={scene === "glide" ? "/vibey/loop.webp" : `/vibey/pose-${ART[scene].src}.webp`} alt="" draggable={false} />
        </div>
        {scene === "host" && (
          <>
            <span className={`${s.join} ${s.j1}`} aria-hidden="true">+1 Riya</span>
            <span className={`${s.join} ${s.j2}`} aria-hidden="true">+1 Kabir</span>
            <span className={`${s.join} ${s.j3}`} aria-hidden="true">+1 Tashi</span>
          </>
        )}
        {scene === "wave" && (
          <>
            <span className={`${s.hi} ${s.h1}`} aria-hidden="true">hi!</span>
            <span className={`${s.hi} ${s.h2}`} aria-hidden="true">same vibe?</span>
          </>
        )}
        {scene === "week" && <span className={s.sat} aria-hidden="true">Sat!</span>}
        {scene === "gig" && (
          <>
            <span className={`${s.note} ${s.n1}`} aria-hidden="true">♪</span>
            <span className={`${s.note} ${s.n2}`} aria-hidden="true">♫</span>
            <span className={`${s.note} ${s.n3}`} aria-hidden="true">♪</span>
          </>
        )}
        {(scene === "seek" || scene === "trail") && (
          <>
            <span className={`${s.glint} ${s.g1}`} aria-hidden="true">✦</span>
            <span className={`${s.glint} ${s.g2}`} aria-hidden="true">✦</span>
          </>
        )}
      </div>
      {says && (
        <figcaption className={s.says}>
          <span className={s.name}>Vibey</span> {says}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Vibey inside a chapter (ARPIT, 2026-12-10: "a part of the tab, anywhere inside it"). He stands on the
 * top edge of a block of the chapter, doing that chapter's thing, with his line beside him. Only on
 * /preview; elsewhere the block shows as it is.
 */
export function Perched({ tab, side = "right", children }: { tab: HomeTabId; side?: "left" | "right"; children: ReactNode }) {
  const polish = usePolish();
  if (!polish || !SHOW_VIBEY) return <>{children}</>;
  const v = chapterVoice[tab];
  return (
    <div className={`${s.perched} ${side === "left" ? s.onLeft : ""}`}>
      <div className={s.perch}>
        <Vibey scene={v.vibey} says={v.says} size={150} className={s.perchVibey} />
      </div>
      {children}
    </div>
  );
}
