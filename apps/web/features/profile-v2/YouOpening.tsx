"use client";

import Link from "next/link";
import { useEffect } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Settings01Icon } from "@hugeicons/core-free-icons";
import ph from "@/features/phone/phone.module.css";
import o from "@/features/phone/profileOpening.module.css";
import { ProfileOpening } from "@/features/phone/ProfileOpening";
import { interestById } from "@/lib/taxonomy";
import { MainAction, SAMPLE, type Profile } from "./shared";

/**
 * Your profile's opening (ARPIT, 2026-12-21): the same quick-sheet start as every full profile, with
 * your own buttons under the stamp. There is one profile: "See what others see" turns this same page
 * into a visitor's view (Connect instead of Edit, private lists hidden), not a second copy.
 */
export function YouOpening({ p }: { p: Profile }) {
  const { me, name, asViber, setAsViber, where, intentLabels } = p;
  // pages stay mounted after you leave them, so the page is yours again when you come back
  useEffect(() => () => setAsViber(false), [setAsViber]);
  const likes = me.interests.slice(0, 4).map((i) => interestById[i]?.label ?? i);

  return (
    <ProfileOpening
      cover="/phone/photos/you-cover.webp"
      name={name}
      age={SAMPLE.age}
      tint="b"
      line={me.vibe || "No bio. Just vibes."}
      tags={likes}
      chips={intentLabels}
      kicker={where}
      meta={
        <>
          In town <b>{SAMPLE.arrives}</b> to <b>{SAMPLE.leaves}</b> · Age verified ✓
        </>
      }
      stamp={[`${SAMPLE.pastPlans.length} plans done, all went fine`, `Vouched for by ${SAMPLE.vouches.length} Vibers`]}
    >
      {asViber ? (
        <div className={o.actions}>
          <p className={o.seeing} role="status">
            This is your profile the way other Vibers see it.
          </p>
          <MainAction p={p} className={o.connect} />
          <button type="button" className={ph.btn2} onClick={() => setAsViber(false)}>
            Back to your view
          </button>
        </div>
      ) : (
        <div className={o.actions}>
          <Link href={p.settingsHref} className={`${ph.btn2} ${o.main}`}>
            Edit profile
          </Link>
          <Link href={p.settingsHref} className={`${ph.btn2} ${o.icon}`} aria-label="Settings">
            <HugeiconsIcon icon={Settings01Icon} size={18} strokeWidth={1.8} />
          </Link>
          <button type="button" className={ph.btn2} onClick={() => setAsViber(true)}>
            See what others see
          </button>
        </div>
      )}
    </ProfileOpening>
  );
}
