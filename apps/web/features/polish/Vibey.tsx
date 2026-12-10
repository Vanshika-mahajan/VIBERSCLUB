"use client";

import { useEffect, useRef, type ReactNode } from "react";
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

export function Vibey({ scene, says, size = 190, className }: { scene: VibeyScene; says?: string; size?: number; className?: string }) {
  const { stage, rise, react, burst } = useVibeyReacts();
  return (
    <figure className={`${s.vibey} ${className ?? ""}`} style={{ width: size }}>
      <div ref={stage} className={`${s.stage} ${s[scene]}`}>
       <div ref={rise} className={s.rise}>
       <div ref={react} className={s.react}>
        <span ref={burst} className={s.burst} aria-hidden="true" />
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
       </div>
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
  if (!polish) return <>{children}</>;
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

/**
 * Vibey reacts to you (ARPIT, 2026-12-10, after sentry.io's bugs). Four small moves, none needing new art:
 *   rises from behind the edge he stands on as he scrolls into view (CSS, tied to the scroll);
 *   ducks behind that edge when a mouse comes near, then peeks back up a moment later;
 *   jolts with a little amber burst when poked (click or tap);
 *   leans a few degrees towards the pointer.
 * Under reduced motion he only stands there.
 */
function useVibeyReacts() {
  const stage = useRef<HTMLDivElement>(null);
  const rise = useRef<HTMLDivElement>(null);
  const react = useRef<HTMLDivElement>(null);
  const burst = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const st = stage.current,
      ri = rise.current,
      re = react.current,
      bu = burst.current;
    if (!st || !ri || !re || !bu) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const hover = matchMedia("(hover: hover)");
    let ducked = false,
      peek = 0,
      raf = 0,
      px = -1;

    const pop = () => {
      window.clearTimeout(peek);
      if (!ducked) return;
      ducked = false;
      re.animate([{ translate: "0 62%" }, { translate: "0 0" }], { duration: 460, easing: "cubic-bezier(0.34, 1.7, 0.5, 1)", fill: "forwards" });
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !hover.matches || still.matches || ducked) return;
      ducked = true;
      re.animate([{ translate: "0 0" }, { translate: "0 62%" }], { duration: 240, easing: "cubic-bezier(0.3, 0, 0.6, 1)", fill: "forwards" });
      // he can't stay hidden for long
      peek = window.setTimeout(pop, 1300);
    };
    const onDown = () => {
      if (still.matches) return;
      pop();
      re.animate(
        [
          { transform: "none" },
          { transform: "translateY(-20%) rotate(-9deg) scale(1.05)", offset: 0.35 },
          { transform: "translateY(0) scale(1.1, 0.88)", offset: 0.7 },
          { transform: "none" },
        ],
        { duration: 560, easing: "cubic-bezier(0.22, 0.7, 0.2, 1)" },
      );
      bu.animate(
        [
          { opacity: 1, scale: "0.4", rotate: "0deg" },
          { opacity: 0, scale: "1.25", rotate: "25deg" },
        ],
        { duration: 420, easing: "ease-out" },
      );
    };
    // leans towards the pointer, a few degrees at most
    const lean = () => {
      raf = 0;
      const r = st.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const d = (px - (r.left + r.width / 2)) / innerWidth;
      ri.style.rotate = `${Math.max(-6, Math.min(6, d * 16)).toFixed(2)}deg`;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still.matches) return;
      px = e.clientX;
      if (!raf) raf = requestAnimationFrame(lean);
    };

    st.addEventListener("pointerenter", onEnter);
    st.addEventListener("pointerleave", pop);
    st.addEventListener("pointerdown", onDown);
    addEventListener("pointermove", onMove, { passive: true });
    return () => {
      st.removeEventListener("pointerenter", onEnter);
      st.removeEventListener("pointerleave", pop);
      st.removeEventListener("pointerdown", onDown);
      removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      window.clearTimeout(peek);
    };
  }, []);

  return { stage, rise, react, burst };
}
