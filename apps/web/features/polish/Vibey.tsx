"use client";

import s from "./vibey.module.css";

/**
 * Vibey on Vibers Club (ARPIT, 2026-12-09: "I also want Vibey across my website", then "it shouldn't
 * fully copy Vibers Connect's Vibey, change Vibey's animation and task a bit"). The character art is
 * Vibers Connect's own (vibersconnect.com/media/vibers/vibey/); the club gives Vibey its own jobs and
 * moves, drawn in code around him: paragliding over the valley, hosting a plan, waving at new Vibers,
 * flipping through the week, drawing a trail, dancing at a gig, spotting a hidden gem, camping safe.
 */
export type VibeyScene = "glide" | "host" | "wave" | "week" | "trail" | "gig" | "seek" | "camp";

const ART: Record<VibeyScene, { src: string; alt: string; flip?: boolean }> = {
  glide: { src: "loop-still", alt: "Vibey paragliding over the valley under a striped canopy" },
  host: { src: "campfire", alt: "Vibey hosting a campfire plan while Vibers join", flip: true },
  wave: { src: "loop-still", alt: "Vibey hopping and saying hi to new Vibers", flip: true },
  week: { src: "laptop", alt: "Vibey flipping through the week's days on a laptop" },
  trail: { src: "map", alt: "Vibey drawing a trail on his map to a pin", flip: true },
  gig: { src: "loop-still", alt: "Vibey dancing at a gig with music notes around him" },
  seek: { src: "gem", alt: "Vibey spotting a sparkling hidden gem through a magnifying glass" },
  camp: { src: "tent", alt: "Vibey tucked in a tent under the stars, lantern glowing", flip: true },
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function Vibey({ scene, says, size = 170, className }: { scene: VibeyScene; says?: string; size?: number; className?: string }) {
  const art = ART[scene];
  return (
    <figure className={`${s.vibey} ${className ?? ""}`} style={{ width: size }}>
      <div className={`${s.stage} ${s[scene]}`}>
        {scene === "glide" && (
          <svg className={s.canopy} viewBox="0 0 200 90" aria-hidden="true">
            <path d="M10 70 Q100 -10 190 70 Q100 40 10 70Z" fill="#D5851F" />
            <path d="M55 52 Q100 0 145 52 Q100 34 55 52Z" fill="#879A6B" />
            <path d="M85 44 Q100 18 115 44 Q100 36 85 44Z" fill="#F7F2E8" />
            <path d="M12 70 L88 150 M188 70 L112 150 M60 56 L94 150 M140 56 L106 150" stroke="#2A1B13" strokeWidth="1" opacity=".55" />
          </svg>
        )}
        {scene === "glide" && <span className={s.cloud} aria-hidden="true" />}
        {scene === "camp" && (
          <>
            <span className={s.glow} aria-hidden="true" />
            <span className={`${s.star} ${s.s1}`} aria-hidden="true" />
            <span className={`${s.star} ${s.s2}`} aria-hidden="true" />
            <span className={`${s.star} ${s.s3}`} aria-hidden="true" />
          </>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/vibey/${art.src}.webp`} alt={art.alt} className={`${s.art} ${art.flip ? s.flip : ""}`} loading="lazy" draggable={false} />
        {scene === "host" && (
          <>
            <span className={`${s.join} ${s.j1}`} aria-hidden="true">+1 Riya</span>
            <span className={`${s.join} ${s.j2}`} aria-hidden="true">+1 Kabir</span>
            <span className={`${s.join} ${s.j3}`} aria-hidden="true">+1 Tashi</span>
            <span className={`${s.spark} ${s.k1}`} aria-hidden="true" />
            <span className={`${s.spark} ${s.k2}`} aria-hidden="true" />
          </>
        )}
        {scene === "wave" && (
          <>
            <span className={`${s.hi} ${s.h1}`} aria-hidden="true">hi!</span>
            <span className={`${s.hi} ${s.h2}`} aria-hidden="true">same vibe?</span>
          </>
        )}
        {scene === "week" && (
          <span className={s.cal} aria-hidden="true">
            <span className={s.calTop} />
            <span className={s.days}>
              {DAYS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        )}
        {scene === "trail" && (
          <svg className={s.path} viewBox="0 0 120 80" aria-hidden="true">
            <path d="M8 70 C30 70 30 30 55 36 S90 60 104 18" fill="none" stroke="#2A1B13" strokeWidth="2.2" strokeDasharray="4 5" strokeLinecap="round" />
            <circle cx="104" cy="14" r="5.5" fill="#D5851F" />
          </svg>
        )}
        {scene === "gig" && (
          <>
            <span className={`${s.note} ${s.n1}`} aria-hidden="true">♪</span>
            <span className={`${s.note} ${s.n2}`} aria-hidden="true">♫</span>
            <span className={`${s.note} ${s.n3}`} aria-hidden="true">♪</span>
          </>
        )}
        {scene === "seek" && (
          <>
            <span className={`${s.glint} ${s.g1}`} aria-hidden="true">✦</span>
            <span className={`${s.glint} ${s.g2}`} aria-hidden="true">✦</span>
          </>
        )}
        {scene === "camp" && <span className={s.zzz} aria-hidden="true">z z z</span>}
      </div>
      {says && (
        <figcaption className={s.says}>
          <span className={s.name}>Vibey</span> {says}
        </figcaption>
      )}
    </figure>
  );
}
