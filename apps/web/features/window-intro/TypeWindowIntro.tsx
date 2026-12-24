"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { handover, preloadHome } from "@/features/camp/handover";
import s from "./window.module.css";

/**
 * "Type as a window" (ARPIT, 2026-12-15), a new intro kept at /intro-window for review.
 * The screen is espresso. VIBERS CLUB is cut out of it, so the Manali valley footage shows only through
 * the letters. The letters then grow around a point inside the I until the valley fills the screen, a line
 * lands, and the visitor moves on to Home (or it moves on by itself). Skip intro, Escape or Enter leave.
 *
 * The cut-out is an SVG mask over a full-screen video: a white rect with the words in black. The whole
 * timeline runs on one clock, so `window.__typeWindow.at(t)` can freeze it for review captures (dev only).
 */

const KICKER_IN = 0.2;
const LETTERS_IN = 0.5; // first letter starts showing the valley
const LETTER_STEP = 0.09;
const LETTER_DUR = 0.7;
const ZOOM_AT = 3.2;
const ZOOM_DUR = 2.6;
const LINE_AT = ZOOM_AT + ZOOM_DUR - 0.2;
const LEAVE_AT = LINE_AT + 4.2;

const WORDS = ["VIBERS", "CLUB"] as const;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
// slow start, then the letters rush past; the scale moves on a log curve so every doubling takes as long
const easeZoom = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Layout = { w: number; h: number; size: number; y1: number; y2: number; fx: number; fy: number; maxScale: number };

export function TypeWindowIntro() {
  const router = useRouter();
  const svg = useRef<SVGSVGElement>(null);
  const group = useRef<SVGGElement>(null);
  const first = useRef<SVGTextElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const shade = useRef<SVGRectElement>(null);
  const kicker = useRef<HTMLParagraphElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const layout = useRef<Layout | null>(null);
  const t0 = useRef<number | null>(null);
  const fixedT = useRef<number | null>(null);
  const leaving = useRef(false);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [lay, setLay] = useState<Layout | null>(null);
  const [done, setDone] = useState(false);

  const leave = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    const v = video.current;
    // lay the valley's last frame over Home until Home's pictures are in, like the painted intro does
    if (v && v.readyState >= 2 && v.videoWidth) {
      try {
        const c = document.createElement("canvas");
        const W = window.innerWidth;
        const H = window.innerHeight;
        c.width = W;
        c.height = H;
        const ctx = c.getContext("2d");
        if (ctx) {
          const k = Math.max(W / v.videoWidth, H / v.videoHeight) * (Number(v.dataset.scale) || 1);
          const dw = v.videoWidth * k;
          const dh = v.videoHeight * k;
          ctx.drawImage(v, (W - dw) / 2, (H - dh) / 2, dw, dh);
          const img = new Image();
          img.src = c.toDataURL("image/jpeg", 0.88);
          handover.show(img, preloadHome());
        }
      } catch {
        /* a tainted or unready frame only costs the hand-over picture */
      }
    }
    router.push("/home");
  }, [router]);

  // measure the screen; the words are fitted to it once Syne is in
  useEffect(() => {
    const size = () => setBox({ w: window.innerWidth, h: window.innerHeight });
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, []);

  useEffect(() => {
    if (!box) return;
    let alive = true;
    document.fonts
      .load('800 100px "Syne Variable"')
      .catch(() => {})
      .then(() => {
        if (!alive || !first.current || !group.current) return;
        const { w, h } = box;
        const portrait = h > w;
        // first set at 100px to read the words' real width, then scale to fit
        const probe = first.current;
        probe.setAttribute("font-size", "100");
        const width100 = probe.getComputedTextLength() || 640;
        const size = Math.min(((portrait ? 0.9 : 0.8) * w * 100) / width100, h * (portrait ? 0.16 : 0.3));
        const lineGap = size * 0.98;
        const y1 = h / 2 - lineGap * 0.5 + size * 0.36;
        const y2 = y1 + lineGap;
        probe.setAttribute("font-size", String(size));
        // the zoom flies into the middle of the I's stem
        const ext = probe.getExtentOfChar(1);
        const fx = ext.x + ext.width / 2;
        const fy = y1 - size * 0.36;
        const stem = Math.max(4, ext.width * 0.5);
        const next = { w, h, size, y1, y2, fx, fy, maxScale: (Math.max(w, h) * 2.4) / stem };
        layout.current = next;
        setLay(next);
        setReady(true);
      });
    return () => {
      alive = false;
    };
  }, [box]);

  // one clock drives everything
  useEffect(() => {
    if (!ready) return;
    leaving.current = false;
    t0.current = performance.now();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) fixedT.current = LINE_AT + 1.2;
    router.prefetch("/home");
    void video.current?.play().catch(() => {});

    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const L = layout.current;
      if (!L || !group.current) return;
      const t = fixedT.current ?? (performance.now() - (t0.current ?? 0)) / 1000;

      if (kicker.current) {
        const a = clamp((t - KICKER_IN) / 0.8) * (1 - clamp((t - ZOOM_AT) / 0.5));
        kicker.current.style.opacity = String(a);
        kicker.current.style.transform = `translateY(${(1 - easeOut(clamp((t - KICKER_IN) / 0.8))) * 8}px)`;
      }

      // letters open one by one, each a window that slides up into place
      const chars = group.current.querySelectorAll<SVGTSpanElement>("tspan");
      chars.forEach((c, i) => {
        const p = easeOut(clamp((t - LETTERS_IN - i * LETTER_STEP) / LETTER_DUR));
        c.setAttribute("fill-opacity", p.toFixed(3));
      });
      const rise = (1 - easeOut(clamp((t - LETTERS_IN) / 1.4))) * L.size * 0.12;

      // the zoom
      const z = easeZoom(clamp((t - ZOOM_AT) / ZOOM_DUR));
      const k = Math.exp(Math.log(L.maxScale) * z);
      // the point in the I drifts to the screen's centre as we go in
      const cx = L.fx + (L.w / 2 - L.fx) * z;
      const cy = L.fy + (L.h / 2 - L.fy) * z;
      group.current.setAttribute(
        "transform",
        `translate(${cx} ${cy + rise}) scale(${k}) translate(${-L.fx} ${-L.fy})`,
      );
      if (shade.current) shade.current.style.opacity = String(1 - clamp((z - 0.9) / 0.1));
      if (svg.current) svg.current.style.visibility = z >= 1 ? "hidden" : "visible";

      // the valley eases back from a slow push while we watch
      const v = video.current;
      if (v) {
        const vs = 1.14 - 0.14 * easeOut(clamp(t / (LINE_AT + 2)));
        v.style.transform = `scale(${vs})`;
        v.dataset.scale = String(vs);
      }

      if (line.current) {
        const a = clamp((t - LINE_AT) / 0.9);
        line.current.style.opacity = String(a);
        line.current.style.transform = `translateY(${(1 - easeOut(a)) * 14}px)`;
        line.current.style.pointerEvents = a > 0.5 ? "auto" : "none";
        if (veil.current) veil.current.style.opacity = String(a);
      }
      if (t >= LINE_AT && !done) setDone(true);
      if (!reduced && fixedT.current == null && t >= LEAVE_AT) leave();
    };
    raf = requestAnimationFrame(frame);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") leave();
    };
    window.addEventListener("keydown", onKey);

    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __typeWindow?: unknown }).__typeWindow = {
        at: (x: number | null) => {
          fixedT.current = x;
        },
      };
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
    };
    // `done` only gates a one-time state flip, it must not restart the clock
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, leave, router]);

  const w = box?.w ?? 1600;
  const h = box?.h ?? 1000;
  const L = lay;
  let n = 0;

  return (
    <div className={s.root}>
      <video
        ref={video}
        className={s.video}
        src="/intro-window/valley.mp4"
        poster="/intro-window/valley.webp"
        muted
        playsInline
        loop
        preload="auto"
        aria-hidden="true"
      />
      <svg
        ref={svg}
        className={s.cut}
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        aria-hidden="true"
      >
        <defs>
          <mask id="vc-window" maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
            <rect width={w} height={h} fill="#fff" />
            <g ref={group} style={{ visibility: ready ? "visible" : "hidden" }}>
              {WORDS.map((word, wi) => (
                <text
                  key={word}
                  ref={wi === 0 ? first : undefined}
                  x={w / 2}
                  y={wi === 0 ? (L?.y1 ?? h / 2) : (L?.y2 ?? h / 2 + 100)}
                  textAnchor="middle"
                  fontSize={L?.size ?? 100}
                  className={s.word}
                  fill="#000"
                >
                  {[...word].map((ch) => (
                    <tspan key={n} fillOpacity={0} data-i={n++}>
                      {ch}
                    </tspan>
                  ))}
                </text>
              ))}
            </g>
          </mask>
        </defs>
        <rect ref={shade} width={w} height={h} fill="#2A1B13" mask="url(#vc-window)" />
      </svg>
      <div className={s.grain} aria-hidden="true" />

      <div ref={veil} className={s.veil} aria-hidden="true" />
      <p
        ref={kicker}
        className={s.kicker}
        style={L ? { top: Math.max(56, L.y1 - L.size * 1.05 - 28) } : undefined}
      >
        Manali · Find your people
      </p>
      <h1 className={s.srOnly}>Vibers Club</h1>

      <div ref={line} className={s.line}>
        <p className={s.say}>
          Come for the mountains. <span>Stay for the people.</span>
        </p>
        <button type="button" className={s.enter} onClick={leave} tabIndex={done ? 0 : -1}>
          Enter the club
        </button>
      </div>

      <button type="button" className={s.skip} onClick={leave}>
        Skip intro
      </button>
    </div>
  );
}
