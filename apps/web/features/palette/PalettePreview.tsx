"use client";

import { useEffect, useState } from "react";
import { PlansScreen } from "@/features/plans/PlansScreen";

/**
 * Preview of colour strengths taken from ARPIT's reference picture (2026-12-07): warmer cream,
 * deep olive instead of espresso, dusk blue as the second voice instead of sage, amber kept as the
 * action. It overrides the theme tokens on this page only; nothing else on the site changes.
 */
type Base = {
  paper: string; recess: string; surface: string; sand: string;
  ink: string; ink2: string; muted: string;
  dark: string; darkHover: string;
  second: string; secondDeep: string; secondNum: string; wash: string;
  amber: string; amberHover: string; amberText: string;
};

const tokens = (b: Base) =>
  ({
    "--color-canvas": b.paper,
    "--color-recess": b.recess,
    "--color-surface": b.surface,
    "--color-raised": b.surface,
    "--color-ivory": b.paper,
    "--color-ink": b.ink,
    "--color-ink2": b.ink2,
    "--color-muted": b.muted,
    "--color-espresso": b.dark,
    "--color-olive": b.dark,
    "--color-brand": b.dark,
    "--color-brand-hover": b.darkHover,
    "--color-cta": b.amber,
    "--color-cta-hover": b.amberHover,
    "--color-on-amber": b.ink,
    "--color-on-cta": b.paper,
    "--color-accent": b.amberText,
    "--color-sage": b.second,
    "--color-sage-ink": b.second,
    "--color-sage-deep": b.secondDeep,
    "--color-sage-num": b.secondNum,
    "--color-accent-wash": b.wash,
    "--color-mist": b.wash,
    "--color-sand": b.sand,
    "--color-line": "rgba(40, 40, 20, 0.14)",
    "--color-line2": "rgba(40, 40, 20, 0.3)",
  }) as Record<string, string>;

type Option = { id: string; label: string; note: string; swatches: [string, string][]; base?: Base };

const options: Option[] = [
  {
    id: "current", label: "Current", note: "What the site uses today.",
    swatches: [["Ivory", "#F7F2E8"], ["Espresso", "#2A1B13"], ["Sage", "#879A6B"], ["Amber", "#D5851F"]],
  },
  {
    id: "a", label: "A · From your picture", note: "Cream paper, deep olive for structure, dusk blue for people and places.",
    swatches: [["Cream", "#F8EBDB"], ["Deep olive", "#32331E"], ["Dusk blue", "#3B5C6F"], ["Amber", "#DE7E1E"]],
    base: { paper: "#F8EBDB", recess: "#FBF3E8", surface: "#F1E2CE", sand: "#E8DAC5", ink: "#282814", ink2: "#3E3E28", muted: "#5E5B45", dark: "#32331E", darkHover: "#45462C", second: "#3B5C6F", secondDeep: "#2E4A5A", secondNum: "#4E7186", wash: "#DCE4E6", amber: "#DE7E1E", amberHover: "#E8963F", amberText: "#9A4F0A" },
  },
  {
    id: "b", label: "B · Sky leads", note: "The blue sky becomes the strong colour; olive moves to tags.",
    swatches: [["Sand", "#F5EDE0"], ["Dusk navy", "#233746"], ["Olive", "#4F5634"], ["Amber", "#DE7E1E"]],
    base: { paper: "#F5EDE0", recess: "#FAF5EC", surface: "#ECE2D2", sand: "#E4DACA", ink: "#1E2A33", ink2: "#33414B", muted: "#55606A", dark: "#233746", darkHover: "#30495B", second: "#4F5634", secondDeep: "#3E4428", secondNum: "#656C47", wash: "#E3E4D3", amber: "#DE7E1E", amberHover: "#E8963F", amberText: "#9A4F0A" },
  },
  {
    id: "c", label: "C · Soft olive", note: "Lighter paper and a gentler olive; calm and airy.",
    swatches: [["Light cream", "#F6EFE2"], ["Olive", "#3A3B26"], ["Moss", "#5F6E45"], ["Amber", "#D5851F"]],
    base: { paper: "#F6EFE2", recess: "#FBF7EF", surface: "#EEE6D6", sand: "#E3E7D5", ink: "#2C2C1C", ink2: "#424230", muted: "#5F5E4B", dark: "#3A3B26", darkHover: "#4C4D33", second: "#5F6E45", secondDeep: "#4A5735", secondNum: "#6E7D53", wash: "#E3E7D5", amber: "#D5851F", amberHover: "#E29A40", amberText: "#8A4F0C" },
  },
  {
    id: "d", label: "D · Golden hour", note: "Peachier paper, the darkest olive, brighter amber and a lighter blue.",
    swatches: [["Peach cream", "#F9E8D3"], ["Night olive", "#2B2A1A"], ["Lake blue", "#4A7086"], ["Bright amber", "#E5761A"]],
    base: { paper: "#F9E8D3", recess: "#FCF2E6", surface: "#F2DFC7", sand: "#EAD8C0", ink: "#24231A", ink2: "#3B3A2A", muted: "#5D5847", dark: "#2B2A1A", darkHover: "#3E3D28", second: "#3F6478", secondDeep: "#30505F", secondNum: "#4A7086", wash: "#DCE6EA", amber: "#E5761A", amberHover: "#EE8F3C", amberText: "#9A4706" },
  },
];

export function PalettePreview() {
  const [mode, setMode] = useState("a");
  const option = options.find((o) => o.id === mode)!;
  // the whole page takes the colours (top line and contents too), and goes back when you leave it
  useEffect(() => {
    if (!option.base) return;
    const root = document.documentElement;
    const entries = Object.entries(tokens(option.base));
    for (const [k, v] of entries) root.style.setProperty(k, v);
    document.body.style.background = option.base.paper;
    return () => {
      for (const [k] of entries) root.style.removeProperty(k);
      document.body.style.background = "";
    };
  }, [option]);
  return (
    <div>
      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="kicker">Palette preview</h1>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Palette">
            {options.map((o) => (
              <button key={o.id} type="button" className="chip" aria-pressed={mode === o.id} onClick={() => setMode(o.id)}>
                {o.label}
              </button>
            ))}
          </div>
        </div>
        <p className="mb-3 text-sm text-ink2">{option.note} The Vibers Club logo stays the same in every option.</p>
        <ul className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Colours">
          {option.swatches.map(([name, hex]) => (
            <li key={name} className="border border-line">
              <span className="block h-16" style={{ background: hex }} />
              <span className="block px-3 py-2 text-sm">
                <b className="block">{name}</b>
                <span className="text-muted">{hex}</span>
              </span>
            </li>
          ))}
        </ul>

        <section data-tone="dark" className="mb-12 bg-brand px-6 py-10 text-on-cta md:px-10 md:py-14" aria-label="Sample band">
          <p className="mb-4 text-[0.7rem] tracking-[0.2em] uppercase opacity-80">A cultural lifestyle community</p>
          <p className="font-display text-[2.6rem] leading-[0.92] font-bold tracking-[-0.03em] md:text-[4.4rem]">
            Spaces for curious people<span className="text-cta">.</span>
          </p>
          <div className="mt-8 grid gap-6 border-t border-white/20 pt-6 sm:grid-cols-3">
            {[["01", "People", "Meet Vibers on your dates."], ["02", "Places", "Spots locals love."], ["03", "Events", "Bonfires, treks, jams."]].map(([n, t, d]) => (
              <div key={n}>
                <span className="text-sm opacity-80">{n}</span>
                <b className="block font-display text-2xl">{t}</b>
                <span className="text-sm opacity-85">{d}</span>
              </div>
            ))}
          </div>
        </section>

        <PlansScreen />
      </div>
    </div>
  );
}
