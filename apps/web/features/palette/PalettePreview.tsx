"use client";

import { useEffect, useMemo, useState } from "react";
import { PlansScreen } from "@/features/plans/PlansScreen";
import { CURRENT, PALETTES, presets, theme, type BgBase, type Strengths } from "./mix";

/**
 * Palette lab (ARPIT, 2026-12-07): the same four colours (Ivory, Espresso, Sage, Amber), with a slider
 * for how strong each one is, and the page background free to take any of them. While this page is open
 * the whole site takes the mix (top line and contents too); the Vibers Club logo keeps its own colours.
 * Nothing is saved: leaving the page puts the site back as it was.
 */
export function PalettePreview() {
  const [s, setS] = useState<Strengths>(presets[1].s);
  const t = useMemo(() => theme(s), [s]);
  const up = (patch: Partial<Strengths>) => setS((x) => ({ ...x, ...patch }));
  const P = PALETTES[s.set];
  const bgNames = P.names;

  useEffect(() => {
    const root = document.documentElement;
    const entries = Object.entries(t.tokens);
    for (const [k, v] of entries) root.style.setProperty(k, v);
    document.body.style.background = t.paper;
    document.body.style.color = t.tokens["--color-ink"];
    // the top line and the contents re-read which regions are dark
    requestAnimationFrame(() => dispatchEvent(new Event("resize")));
    return () => {
      for (const [k] of entries) root.style.removeProperty(k);
      document.body.style.background = "";
      document.body.style.color = "";
    };
  }, [t]);

  const slider = (key: "espresso" | "sage" | "amber", label: string) => (
    <label className="block">
      <span className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 font-semibold">
          <span className="inline-block h-4 w-4 border border-line2" style={{ background: P.colours[key] }} aria-hidden="true" />
          {label}
        </span>
        <span className="text-muted">{s[key] === 50 ? "as today" : s[key] < 50 ? "softer" : "stronger"} · {s[key]}</span>
      </span>
      <input type="range" min={0} max={100} value={s[key]} onChange={(e) => up({ [key]: Number(e.target.value) })} className="mt-2 w-full accent-[var(--color-cta)]" />
    </label>
  );

  return (
    <div>
      {/* a dark page: the top line and the contents switch to ivory, as over any dark region */}
      {t.dark && <div data-tone="dark" aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10" />}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="kicker">Palette lab · Ivory, Espresso, Sage, Amber</h1>
        <button type="button" className="link text-sm" onClick={() => setS(CURRENT)}>Back to today</button>
      </div>

      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Starting mixes">
        {presets.map((p) => (
          <button key={p.id} type="button" className="chip" aria-pressed={JSON.stringify(p.s) === JSON.stringify(s)} onClick={() => setS(p.s)}>
            {p.label}
          </button>
        ))}
      </div>

      <section aria-label="Strengths" className="mb-8 grid gap-6 border-y border-ink py-5 md:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-semibold">Page background</p>
          <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Background colour">
            {(Object.keys(P.colours) as BgBase[]).map((b) => (
              <button key={b} type="button" className="chip" aria-pressed={s.bg === b} onClick={() => up({ bg: b, bgAmount: b === "ivory" ? 50 : s.bg === "ivory" ? 25 : s.bgAmount })}>
                <span className="inline-block h-3 w-3 border border-line2" style={{ background: P.colours[b] }} aria-hidden="true" />
                {bgNames[b]}
              </button>
            ))}
          </div>
          <label className="block">
            <span className="flex justify-between text-sm">
              <span>{s.bg === "ivory" ? "How strong Ivory (whiter to creamier)" : `How much ${bgNames[s.bg]}`}</span>
              <span className="text-muted">{s.bg === "ivory" ? (s.bgAmount === 50 ? "as today · 50" : `${s.bgAmount < 50 ? "whiter" : "creamier"} · ${s.bgAmount}`) : `${s.bgAmount}%`}</span>
            </span>
            <input type="range" min={0} max={100} value={s.bgAmount} onChange={(e) => up({ bgAmount: Number(e.target.value) })} className="mt-2 w-full accent-[var(--color-cta)]" />
          </label>
          <p className="mt-3 text-xs text-muted">
            Paper now <b className="text-ink">{t.paper.toUpperCase()}</b>
            {t.dark ? " · a dark page, so the text turns ivory" : ""}
          </p>
        </div>
        <div className="grid gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold">Deep bands in</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Band colour">
              {(["espresso", "sage", "amber"] as const).map((b) => (
                <button key={b} type="button" className="chip" aria-pressed={s.band === b} onClick={() => up({ band: b })}>
                  <span className="inline-block h-3 w-3 border border-line2" style={{ background: P.colours[b] }} aria-hidden="true" />
                  {P.names[b]}
                </button>
              ))}
            </div>
          </div>
          {slider("espresso", `${P.names.espresso} (type, lines, bands)`)}
          {slider("sage", `${P.names.sage} (people and places)`)}
          {slider("amber", `${P.names.amber} (the main action)`)}
        </div>
        <ul className="grid gap-1 text-xs md:col-span-2 md:grid-cols-5" aria-label="Readability">
          {t.checks.map((c) => (
            <li key={c.label} className="flex items-center gap-1.5">
              <span className={`inline-block h-2 w-2 rounded-full ${c.ratio >= 4.5 ? "bg-ok" : "bg-danger"}`} aria-hidden="true" />
              {c.label}: {c.ratio.toFixed(1)}:1 {c.ratio >= 4.5 ? "" : "(too low)"}
            </li>
          ))}
        </ul>
      </section>

      <section data-tone="dark" className="mb-12 bg-brand px-6 py-10 text-on-cta md:px-10 md:py-14" aria-label="Sample band">
        <p className="mb-4 text-[0.7rem] tracking-[0.2em] uppercase">A cultural lifestyle community</p>
        <p className="font-display text-[2.6rem] leading-[0.92] font-bold tracking-[-0.03em] md:text-[4.4rem]">
          Spaces for curious people<span className="text-cta">.</span>
        </p>
        <div className="mt-8 grid gap-6 border-t border-current/20 pt-6 sm:grid-cols-3">
          {[["01", "People", "Meet Vibers on your dates."], ["02", "Places", "Spots locals love."], ["03", "Events", "Bonfires, treks, jams."]].map(([n, title, d]) => (
            <div key={n}>
              <span className="text-sm">{n}</span>
              <b className="block font-display text-2xl">{title}</b>
              <span className="text-sm">{d}</span>
            </div>
          ))}
        </div>
      </section>

      <PlansScreen />
    </div>
  );
}
