"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { handover, preloadHome } from "@/features/camp/handover";
import s from "./reel.module.css";

/**
 * The story reel intro (ARPIT, 2026-12-16: "full-screen reel", "crisp and cinematic"), at /intro-window.
 * It says what the club is in ARPIT's own clips: Solo to Manali? → Vibers on your dates → quick plans →
 * Came alone. Left with a crew. → VIBERS CLUB over the paraglider → Home. No dates, times or counts in the
 * copy (ARPIT). Widescreen bars on landscape screens, one film grade baked into the clips
 * (public/intro-reel), dissolves on the big moments and cuts on the plans. Skip intro, Escape and Enter leave.
 * Dev only: `window.__reel.at(t)` freezes the clock and seeks the clips, for review captures.
 */

type Scene = {
  d: number; // seconds on screen
  clip: string;
  kick: string;
  lines: string[];
  xf?: number; // dissolve in from the scene before, in seconds; none means a cut
  tags?: string[];
  dim?: boolean;
  final?: boolean;
};

const SCENES: Scene[] = [
  { d: 3.3, clip: "valley", kick: "Your trip", lines: ["Solo to", "Manali?"] },
  {
    d: 3.4,
    clip: "camp",
    kick: "Who else is going",
    lines: ["Vibers on", "your dates."],
    tags: ["Meera · Delhi", "Tashi · local", "Lena · Berlin", "Kabir · Pune"],
    xf: 0.6,
  },
  { d: 1.6, clip: "road", kick: "Quick plans", lines: ["Split the cab."], xf: 0.5 },
  { d: 1.6, clip: "snow", kick: "Quick plans", lines: ["Snow day?"] },
  { d: 1.6, clip: "zip", kick: "Quick plans", lines: ["Zipline, anyone?"] },
  { d: 1.6, clip: "river", kick: "Quick plans", lines: ["River walk?"] },
  { d: 3.3, clip: "friends", kick: "", lines: ["Came alone.", "Left with a crew."], dim: true, xf: 0.6 },
  { d: 5.8, clip: "glide", kick: "Plans over profiles", lines: ["VIBERS", "CLUB"], final: true, xf: 0.8 },
];

const TIMES = (() => {
  let acc = 0;
  const t = SCENES.map((sc) => {
    const a = acc;
    acc += sc.d;
    return { a, b: acc, vis: acc };
  });
  t.forEach((x, i) => (x.vis = x.b + (SCENES[i + 1]?.xf ?? 0)));
  return { list: t, total: acc };
})();
const LEAVE_AT = TIMES.total + 1.2;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const eo = (t: number) => 1 - Math.pow(1 - t, 3);
const e4 = (t: number) => 1 - Math.pow(1 - t, 4);

export function ReelIntro() {
  const router = useRouter();
  const sceneEls = useRef<(HTMLDivElement | null)[]>([]);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const kicks = useRef<(HTMLDivElement | null)[]>([]);
  const lines = useRef<(HTMLSpanElement | null)[][]>(SCENES.map(() => []));
  const tags = useRef<(HTMLSpanElement | null)[]>([]);
  const title = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const started = useRef<boolean[]>(SCENES.map(() => false));
  const fixedT = useRef<number | null>(null);
  const leaving = useRef(false);
  const [ready, setReady] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  const leave = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    // lay the last frame over Home until Home's pictures are in, as the painted intro does
    const i = SCENES.length - 1;
    const v = videos.current[i];
    if (v && v.readyState >= 2 && v.videoWidth && sceneEls.current[i]?.style.display !== "none") {
      try {
        const c = document.createElement("canvas");
        const W = window.innerWidth;
        const H = window.innerHeight;
        c.width = W;
        c.height = H;
        const ctx = c.getContext("2d");
        if (ctx) {
          const r = v.getBoundingClientRect();
          ctx.fillStyle = "#0d0806";
          ctx.fillRect(0, 0, W, H);
          const k = Math.max(r.width / v.videoWidth, r.height / v.videoHeight);
          const dw = v.videoWidth * k;
          const dh = v.videoHeight * k;
          ctx.drawImage(v, r.left + (r.width - dw) / 2, r.top + (r.height - dh) / 2, dw, dh);
          const img = new Image();
          img.src = c.toDataURL("image/jpeg", 0.88);
          handover.show(img, preloadHome());
        }
      } catch {
        /* without the picture Home simply appears */
      }
    }
    videos.current.forEach((x) => x?.pause());
    router.push("/home");
  }, [router]);

  // start once the first clip can play, so the reel never opens on a blank frame
  useEffect(() => {
    const v = videos.current[0];
    if (!v) return;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      setReady(true);
    };
    if (v.readyState >= 3) go();
    v.addEventListener("canplay", go);
    const fallback = window.setTimeout(go, 2500); // a slow network still gets the reel
    return () => {
      v.removeEventListener("canplay", go);
      window.clearTimeout(fallback);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    leaving.current = false;
    started.current = SCENES.map(() => false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) fixedT.current = TIMES.total - 0.6;
    const t0 = performance.now();
    router.prefetch("/home");

    let raf = 0;
    let shownEnd = false;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const frozen = fixedT.current != null;
      const t = fixedT.current ?? (performance.now() - t0) / 1000;

      SCENES.forEach((sc, i) => {
        const { a, vis } = TIMES.list[i];
        const el = sceneEls.current[i];
        const v = videos.current[i];
        if (!el) return;
        const on = t >= a && t < vis;
        el.style.display = on ? "block" : "none";
        if (!on) return;
        const lt = t - a;
        const quick = sc.d < 2;
        el.style.opacity = sc.xf ? String(Math.min(1, lt / sc.xf)) : "1";

        if (v) {
          if (frozen) {
            v.pause();
            const vt = Math.min(lt, (v.duration || 9) - 0.05);
            if (Math.abs(v.currentTime - vt) > 0.02) v.currentTime = vt;
          } else if (!started.current[i]) {
            started.current[i] = true;
            v.currentTime = 0;
            v.muted = true; // Safari only autoplays when the property, not just the attribute, says muted
            void v.play().catch(() => {
              // a browser that still refuses gets the clip on the first touch, click or key
              const retry = () => void v.play().catch(() => {});
              window.addEventListener("pointerdown", retry, { once: true });
              window.addEventListener("keydown", retry, { once: true });
            });
          }
          // a slow push all through, and a small punch-in on the hard cuts
          const punch = 1 + (quick && !sc.xf ? 0.035 : 0) * (1 - e4(clamp(lt / 0.5)));
          v.style.transform = `scale(${(punch * (1 + (0.045 * lt) / (sc.d + 1))).toFixed(4)})`;
        }

        const k = kicks.current[i];
        if (k) {
          const p = eo(clamp((lt - (quick ? 0.05 : 0.3)) / 0.4));
          k.style.opacity = String(p);
          k.style.setProperty("--dash", String(p));
        }
        lines.current[i].forEach((ln, j) => {
          if (!ln) return;
          const p = e4(clamp((lt - (quick ? 0.15 : 0.45) - j * 0.18) / (quick ? 0.55 : 0.9)));
          ln.style.transform = `translateY(${((1 - p) * 110).toFixed(2)}%)`;
        });
        if (sc.tags) {
          tags.current.forEach((tg, j) => {
            if (!tg) return;
            const p = eo(clamp((lt - 0.8 - j * 0.22) / 0.4));
            tg.style.opacity = String(p);
            tg.style.transform = `translateX(${((1 - p) * 16).toFixed(1)}px)`;
          });
        }
        if (sc.final) {
          const out = clamp((lt - 3.0) / 0.7);
          if (title.current) {
            title.current.style.opacity = String(1 - out);
            title.current.style.transform = `translateY(${(-out * 24).toFixed(1)}px)`;
          }
          const e = clamp((lt - 3.5) / 0.9);
          if (end.current) {
            end.current.style.opacity = String(e);
            end.current.style.transform = `translateY(${((1 - eo(e)) * 14).toFixed(1)}px)`;
            end.current.style.pointerEvents = e > 0.5 ? "auto" : "none";
          }
          if (e > 0.5 && !shownEnd) {
            shownEnd = true;
            setAtEnd(true);
          }
        }
      });
      if (bar.current) bar.current.style.transform = `scaleX(${clamp(t / TIMES.total).toFixed(4)})`;
      if (!frozen && t >= LEAVE_AT) leave();
    };
    raf = requestAnimationFrame(frame);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") leave();
    };
    window.addEventListener("keydown", onKey);
    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __reel?: unknown }).__reel = {
        at: (x: number | null) => {
          fixedT.current = x;
        },
        total: TIMES.total,
      };
    }
    const vids = videos.current;
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      vids.forEach((x) => x?.pause());
    };
  }, [ready, leave, router]);

  return (
    <div className={s.root}>
      <h1 className={s.srOnly}>Vibers Club: find your people in Manali</h1>
      <div className={s.frame}>
        {SCENES.map((sc, i) => (
          <div
            key={sc.clip}
            ref={(el) => {
              sceneEls.current[i] = el;
            }}
            className={s.scene}
            style={{ display: i === 0 ? "block" : "none" }}
          >
            <video
              ref={(el) => {
                videos.current[i] = el;
              }}
              className={s.video}
              src={`/intro-reel/${sc.clip}.mp4`}
              poster={i === 0 ? "/intro-reel/valley.webp" : undefined}
              muted
              playsInline
              autoPlay={i === 0}
              preload="auto"
              aria-hidden="true"
            />
            <div className={sc.final ? s.shadeFinal : s.shade} aria-hidden="true" />
            <div ref={sc.final ? title : undefined} className={sc.final ? s.title : s.copy}>
              {sc.kick && (
                <div
                  ref={(el) => {
                    kicks.current[i] = el;
                  }}
                  className={s.kick}
                >
                  <i aria-hidden="true" />
                  {sc.kick}
                </div>
              )}
              {sc.lines.map((l, j) => (
                <div key={l} className={s.line}>
                  <span
                    ref={(el) => {
                      lines.current[i][j] = el;
                    }}
                    className={sc.dim && j === 1 ? s.dim : undefined}
                  >
                    {l}
                  </span>
                </div>
              ))}
            </div>
            {sc.tags && (
              <div className={s.tags} aria-hidden="true">
                {sc.tags.map((t, j) => (
                  <span
                    key={t}
                    ref={(el) => {
                      tags.current[j] = el;
                    }}
                    className={s.tag}
                  >
                    <b />
                    {t}
                  </span>
                ))}
              </div>
            )}
            {sc.final && (
              <div ref={end} className={s.end}>
                <p>Find your people in Manali.</p>
                <button type="button" onClick={leave} tabIndex={atEnd ? 0 : -1}>
                  Enter the club
                </button>
              </div>
            )}
          </div>
        ))}
        <div ref={bar} className={s.bar} aria-hidden="true" />
      </div>
      <div className={s.grain} aria-hidden="true" />
      <div className={s.top}>
        <span className={s.brand}>VIBERS CLUB</span>
        <button type="button" className={s.skip} onClick={leave}>
          Skip intro
        </button>
      </div>
    </div>
  );
}
