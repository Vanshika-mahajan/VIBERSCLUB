/**
 * Colour strength maths for the palette lab (ARPIT, 2026-12-07: "same palette, experiment with the
 * strengths, and play with the background too"). The four brand colours stay; only how much of each
 * is used changes. Every theme token is derived from the four strengths, so text stays readable.
 */
export const BRAND = { ivory: "#F7F2E8", espresso: "#2A1B13", sage: "#879A6B", amber: "#D5851F" } as const;
export type BgBase = keyof typeof BRAND;

export type Strengths = {
  /** which colour the page is painted in, and how much of it (0 = ivory paper, 100 = the full colour) */
  bg: BgBase;
  bgAmount: number;
  /** 0 to 100; 50 is what the site uses today */
  espresso: number;
  sage: number;
  amber: number;
};

export const CURRENT: Strengths = { bg: "ivory", bgAmount: 0, espresso: 50, sage: 50, amber: 50 };

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
/** a + (b - a) * t, in sRGB */
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * t));
};

const lin = (v: number) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
export const luminance = (h: string) => {
  const [r, g, b] = hex(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/** strength 0..100 around today's colour at 50: below 50 it fades toward ivory, above it deepens */
function strength(colour: string, s: number, deep: string): string {
  return s <= 50 ? mix(BRAND.ivory, colour, 0.25 + 0.75 * (s / 50)) : mix(colour, deep, (s - 50) / 50 * 0.6);
}

/** the darkest shade of `fg` toward `toward` that still reads at 4.5:1 on `bg` */
function readable(fg: string, bg: string, toward: string): string {
  for (let t = 0; t <= 1; t += 0.05) {
    const c = mix(fg, toward, t);
    if (contrast(c, bg) >= 5.4) return c; // headroom for cards, which sit a shade darker than the page
  }
  return toward;
}

export type Theme = { tokens: Record<string, string>; paper: string; dark: boolean; checks: { label: string; ratio: number }[] };

export function theme(s: Strengths): Theme {
  const base = BRAND[s.bg];
  const paper = mix(BRAND.ivory, base, s.bgAmount / 100);
  const dark = luminance(paper) < 0.18;
  const espresso = strength(BRAND.espresso, s.espresso, "#120a06");
  const sage = strength(BRAND.sage, s.sage, "#4a5a35");
  const amber = strength(BRAND.amber, s.amber, "#b35f08");

  const ink = dark ? BRAND.ivory : readable(espresso, paper, "#000000");
  const ink2 = dark ? mix(BRAND.ivory, paper, 0.12) : readable(mix(espresso, paper, 0.12), paper, ink);
  const muted = readable(mix(ink, paper, 0.38), paper, ink);
  // bands and selected things: espresso on a light page; on a dark page, sage carries them
  const brand = dark ? (contrast(sage, paper) > 1.6 ? sage : mix(paper, BRAND.ivory, 0.18)) : espresso;
  const onBrand = contrast(BRAND.ivory, brand) >= 4.5 ? BRAND.ivory : BRAND.espresso;
  const onAmber = contrast(BRAND.espresso, amber) >= 4.5 ? BRAND.espresso : BRAND.ivory;
  const wash = mix(paper, sage, dark ? 0.35 : 0.18 + 0.32 * (s.sage / 100));
  const sageText = readable(dark ? mix(sage, BRAND.ivory, 0.4) : mix(sage, "#2f3a22", 0.45), wash, dark ? BRAND.ivory : "#1f2716");
  const accentText = readable(amber, paper, dark ? BRAND.ivory : "#5a2f04");
  const line = dark ? "rgba(247, 242, 232, 0.16)" : "rgba(42, 27, 19, 0.14)";
  const line2 = dark ? "rgba(247, 242, 232, 0.34)" : "rgba(42, 27, 19, 0.3)";

  const tokens: Record<string, string> = {
    "--color-canvas": paper,
    "--color-recess": mix(paper, dark ? "#000000" : "#ffffff", 0.35),
    "--color-surface": mix(paper, dark ? BRAND.ivory : espresso, 0.06),
    "--color-raised": mix(paper, dark ? BRAND.ivory : espresso, 0.04),
    "--color-ivory": dark ? BRAND.ivory : paper,
    "--color-ink": ink,
    "--color-ink2": ink2,
    "--color-muted": muted,
    "--color-espresso": brand,
    "--color-olive": brand,
    "--color-brand": brand,
    "--color-brand-hover": mix(brand, paper, 0.15),
    "--color-cta": amber,
    "--color-cta-hover": mix(amber, BRAND.ivory, 0.18),
    "--color-on-amber": onAmber,
    "--color-on-cta": onBrand,
    "--color-accent": accentText,
    "--color-sage": sage,
    "--color-sage-ink": sageText,
    "--color-sage-deep": sageText,
    "--color-sage-num": sage,
    "--color-accent-wash": wash,
    "--color-mist": wash,
    "--color-sand": mix(paper, sage, 0.22),
    "--color-line": line,
    "--color-line2": line2,
  };
  return {
    tokens,
    paper,
    dark,
    checks: [
      { label: "Text on the page", ratio: contrast(ink, paper) },
      { label: "Small grey text", ratio: contrast(muted, paper) },
      { label: "Text on Amber buttons", ratio: contrast(onAmber, amber) },
      { label: "Text on bands", ratio: contrast(onBrand, brand) },
      { label: "Text on Sage tags", ratio: contrast(sageText, wash) },
    ],
  };
}

export const presets: { id: string; label: string; s: Strengths }[] = [
  { id: "current", label: "Today", s: CURRENT },
  { id: "sage-day", label: "Sage paper", s: { bg: "sage", bgAmount: 22, espresso: 50, sage: 70, amber: 55 } },
  { id: "warm", label: "Warm amber paper", s: { bg: "amber", bgAmount: 16, espresso: 60, sage: 45, amber: 65 } },
  { id: "full-sage", label: "Full Sage", s: { bg: "sage", bgAmount: 70, espresso: 70, sage: 80, amber: 60 } },
  { id: "night", label: "Espresso night", s: { bg: "espresso", bgAmount: 100, espresso: 50, sage: 60, amber: 60 } },
  { id: "bold", label: "Bold ivory", s: { bg: "ivory", bgAmount: 0, espresso: 85, sage: 85, amber: 80 } },
];
