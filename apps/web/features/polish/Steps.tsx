"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { homeTabs, type HomeTabId } from "@/features/home/tabs/sections";
import s from "./steps.module.css";

/**
 * How the club works, as a carousel (ARPIT, 2026-12-10, after sentry.io's "Catch it. Fix it. Move on."):
 * a row of giant words slides along with the cards, the one in the middle in full colour and its
 * neighbours faint. It moves on by itself every few seconds until you touch it, and stops under reduced
 * motion. Each card opens its chapter.
 */
type Step = { word: string; title: string; line: string; go: string; tab: HomeTabId };
const STEPS: Step[] = [
  { word: "Set dates.", title: "Tell us when", line: "Your Manali dates, five seconds. That's the whole sign-up quiz.", go: "Set your dates", tab: "your-vibe" },
  { word: "Meet Vibers.", title: "See who's here", line: "Vibers on your dates first. Say hi before you've even packed.", go: "Vibers like you", tab: "vibers-like-you" },
  { word: "Make plans.", title: "Say when, find who", line: "A café at four, a sunset at six. Post it, and people say yes.", go: "Quick plans", tab: "plans" },
  { word: "Stay safe.", title: "Roam free", line: "Verified places answer for their guests. Flags keep the club kind.", go: "Stay safe", tab: "safe" },
];
const N = STEPS.length;
const EVERY = 4200;
const poster = (id: HomeTabId) => homeTabs.find((t) => t.id === id)!.poster;
/** the shortest way round from the open card to card i: -1 left, 0 middle, 1 right, 2 out of sight */
const dist = (i: number, at: number) => {
  const d = (((i - at) % N) + N) % N;
  return d > N / 2 ? d - N : d;
};

export function Steps({ onOpen }: { onOpen: (id: HomeTabId) => void }) {
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  const [widths, setWidths] = useState<number[]>([]);
  const [gap, setGap] = useState(40);
  const drag = useRef<{ x: number; id: number } | null>(null);

  const go = useCallback((by: number) => setAt((a) => (((a + by) % N) + N) % N), []);

  // the words have their own widths; measure them to space them evenly
  useLayoutEffect(() => {
    const measure = () => {
      setWidths(words.current.map((w) => w?.offsetWidth ?? 0));
      const w = words.current[0];
      if (w) setGap(parseFloat(getComputedStyle(w).fontSize) * 0.35);
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, []);

  // moves on by itself until touched, hovered or focused; never under reduced motion
  useEffect(() => {
    if (held || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => go(1), EVERY);
    return () => window.clearInterval(t);
  }, [held, go]);

  const wordX = (i: number) => {
    const d = dist(i, at);
    if (d === 0 || !widths.length) return 0;
    const half = (k: number) => (widths[k] ?? 0) / 2;
    const near = (((at + Math.sign(d)) % N) + N) % N;
    const x = half(at) + gap + half(near);
    if (Math.abs(d) === 1) return Math.sign(d) * x;
    return Math.sign(d) * (x + half(near) + gap + half(i));
  };

  return (
    <section
      className={s.steps}
      aria-roledescription="carousel"
      aria-label="How the club works"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHeld(false)}
    >
      <p className="kicker text-center">How the club works</p>

      <div className={s.words} aria-hidden="true">
        {STEPS.map((st, i) => {
          const d = dist(i, at);
          return (
            <span
              key={st.word}
              ref={(el) => {
                words.current[i] = el;
              }}
              className={s.word}
              data-d={Math.abs(d)}
              data-text={st.word}
              style={{ transform: `translateX(calc(-50% + ${wordX(i)}px))` }}
            />
          );
        })}
      </div>

      <div
        className={s.track}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, id: e.pointerId };
          setHeld(true);
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          if (!d || d.id !== e.pointerId) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => (drag.current = null)}
      >
        {STEPS.map((st, i) => {
          const d = dist(i, at);
          const off = Math.abs(d) > 1;
          return (
            <article
              key={st.tab}
              className={s.card}
              data-d={d}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${N}: ${st.word}`}
              aria-hidden={d !== 0}
              inert={d !== 0}
              onClick={() => d !== 0 && go(d)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a still of the chapter's clip */}
              <img src={poster(st.tab)} alt="" className={s.pic} loading="lazy" draggable={false} />
              <div className={s.body}>
                <span className={s.n}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className={s.title}>{st.title}</h3>
                <p className={s.line}>{st.line}</p>
                <button type="button" className="btn btn-sm" tabIndex={off ? -1 : undefined} onClick={() => onOpen(st.tab)}>
                  {st.go} <span className="arrow" aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className={s.controls}>
        <button type="button" className={s.arrowBtn} aria-label="Previous step" onClick={() => go(-1)}>
          ←
        </button>
        <div className={s.dots}>
          {STEPS.map((st, i) => (
            <button key={st.tab} type="button" className={s.dot} aria-label={`Step ${i + 1}: ${st.word}`} aria-current={i === at ? "step" : undefined} onClick={() => setAt(i)} />
          ))}
        </div>
        <button type="button" className={s.arrowBtn} aria-label="Next step" onClick={() => go(1)}>
          →
        </button>
      </div>
      <p className="sr-only" aria-live={held ? "polite" : "off"}>
        Step {at + 1} of {N}: {STEPS[at].word}
      </p>
    </section>
  );
}
