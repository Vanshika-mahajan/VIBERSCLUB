/**
 * Who an event is for, by age (ARPIT, 2026-12-12). A host picks one band (18–30 … 80–90), a custom
 * range, or leaves it open to everyone. Ranges are kept as whole years, both ends included.
 *
 * Bands as ARPIT wrote them share their edges (30 is in "18–30" and in "30–40"). We count an edge
 * age in the band that starts there, so 18–30 means 18 to 29 and 30–40 means 30 to 39. The last band,
 * 80–90, keeps 90. A custom range means exactly what the host typed: 25 to 35 lets in 25 and 35.
 */
export type AgeRange = {
  min: number;
  max: number;
  /** the band's name, for preset bands */ label?: string;
};

export const ADULT = 18;
export const OLDEST = 99;

export const AGE_BANDS: AgeRange[] = [18, 30, 40, 50, 60, 70, 80].map(
  (lo, i, all) => {
    const hi = lo === 18 ? 30 : lo + 10;
    return {
      min: lo,
      max: i === all.length - 1 ? hi : hi - 1,
      label: `${lo}–${hi}`,
    };
  },
);

/** "18–30", "25–35", or "All ages" when the event is open to everyone */
export const ageLabel = (r?: AgeRange | null) =>
  r ? (r.label ?? `${r.min}–${r.max}`) : "All ages";

/** whole years old on `today`, from an ISO birth date (yyyy-mm-dd) */
export function ageOn(dob: string, today: Date): number {
  const [y, m, d] = dob.split("-").map(Number);
  let age = today.getFullYear() - y;
  if (
    today.getMonth() + 1 < m ||
    (today.getMonth() + 1 === m && today.getDate() < d)
  )
    age -= 1;
  return age;
}

/** the day someone born on `dob` turns 18 */
export function adultOn(dob: string): Date {
  const [y, m, d] = dob.split("-").map(Number);
  return new Date(y + ADULT, m - 1, d);
}

/** whether someone of `age` may join an event for `range` (no range = open to everyone, adults only) */
export const fitsAge = (range: AgeRange | undefined | null, age: number) =>
  age >= ADULT && (!range || (age >= range.min && age <= range.max));

/** whether an event shows under an age filter: open events show under every band */
export const inBand = (range: AgeRange | undefined | null, band: AgeRange) =>
  !range || (range.min <= band.max && range.max >= band.min);

/** what is wrong with a custom range, or "" */
export function customAgeError(min: number, max: number): string {
  if (!Number.isInteger(min) || !Number.isInteger(max))
    return "Whole years, please.";
  if (min < ADULT) return "Vibers Club is 18+, so start at 18 or above.";
  if (max > OLDEST) return `Up to ${OLDEST}.`;
  if (max < min) return "The top age has to be at least the bottom one.";
  return "";
}
