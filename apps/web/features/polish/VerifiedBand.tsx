"use client";

import { VIBERS_CONNECT_URL } from "@/features/events/VibersConnect";
import { useInPreview } from "./polish";
import s from "./polish.module.css";

/** a dark band like Vibers Connect's Elite section: why verified places matter, with a way to the stays */
export function VerifiedBand({ onSafe }: { onSafe?: () => void }) {
  // /preview drops the 01 to 03 numbers
  const n = useInPreview() ? () => null : (k: string) => <span>{k}</span>;
  return (
    <section aria-labelledby="verified-title" className={`vc-bleed ${s.band}`} data-tone="dark">
      <div className={s.bandInner}>
        <div>
          <p className={s.lineEyebrow}>Vibers Connect verified</p>
          <h2 id="verified-title" className={s.bandTitle}>
            The stay is checked, <span className={s.bandSoft}>the vibe is yours</span>
          </h2>
          <ol className={s.list}>
            <li>
              {n("01")} Events only at verified properties
            </li>
            <li>
              {n("02")} Staff who answer for their guests
            </li>
            <li>
              {n("03")} Raise a flag, and someone acts on it
            </li>
          </ol>
          <div className={s.actions}>
            <a className={s.pill} href={VIBERS_CONNECT_URL} target="_blank" rel="noopener noreferrer">
              Find your stay <span aria-hidden="true">↗</span>
            </a>
            <a
              className={s.under}
              href="#safe"
              onClick={
                onSafe
                  ? (e) => {
                      e.preventDefault();
                      onSafe();
                    }
                  : undefined
              }
            >
              How we keep it safe
            </a>
          </div>
        </div>
        <div className={s.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/home/sections/explore-ridge.webp" alt="" loading="lazy" />
          <p className={s.photoTag}>
            <span>Manali, HP</span>
            <span>Verified stays</span>
          </p>
        </div>
      </div>
    </section>
  );
}
