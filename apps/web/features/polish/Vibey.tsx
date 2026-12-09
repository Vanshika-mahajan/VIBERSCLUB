"use client";

import s from "./vibey.module.css";

/**
 * Vibey on Vibers Club. Vibers Connect's Vibey in the club's own poses (ARPIT made the eight poses from
 * Vibey's own pictures, 2026-12-10; cut out to public/vibey/pose-*.webp). Each pose moves as a whole
 * character, with small extras around him: steam, +1s, greetings, notes, glints, lantern glow.
 */
export type VibeyScene = "glide" | "host" | "wave" | "week" | "trail" | "gig" | "seek" | "camp";

const ART: Record<VibeyScene, { src: string; alt: string }> = {
  glide: { src: "vibe", alt: "Vibey sipping a coffee, happy" },
  host: { src: "host", alt: "Vibey holding up a +1 sign" },
  wave: { src: "wave", alt: "Vibey waving hello with a big smile" },
  week: { src: "week", alt: "Vibey flipping a desk calendar to December" },
  trail: { src: "trail", alt: "Vibey walking with a trekking pole and a map" },
  gig: { src: "gig", alt: "Vibey dancing in his headphones" },
  seek: { src: "seek", alt: "Vibey looking through binoculars" },
  camp: { src: "camp", alt: "Vibey holding a glowing lantern" },
};

export function Vibey({ scene, says, size = 190, className }: { scene: VibeyScene; says?: string; size?: number; className?: string }) {
  return (
    <figure className={`${s.vibey} ${className ?? ""}`} style={{ width: size }}>
      <div className={`${s.stage} ${s[scene]}`}>
        {scene === "camp" && <span className={s.glow} aria-hidden="true" />}
        <div className={s.art} role="img" aria-label={ART[scene].alt}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/vibey/pose-${ART[scene].src}.webp`} alt="" draggable={false} />
        </div>
        {scene === "glide" && (
          <>
            <span className={`${s.steam} ${s.m1}`} aria-hidden="true" />
            <span className={`${s.steam} ${s.m2}`} aria-hidden="true" />
          </>
        )}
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
