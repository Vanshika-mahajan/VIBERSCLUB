"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Settings01Icon } from "@hugeicons/core-free-icons";
import ph from "@/features/phone/phone.module.css";
import o from "@/features/phone/profileOpening.module.css";
import { ProfileOpening } from "@/features/phone/ProfileOpening";
import { VibeyDenButton } from "@/features/vibey3d/pet/VibeyDen";
import { interestById } from "@/lib/taxonomy";
import { SAMPLE, type Profile } from "./shared";

/**
 * Your profile's opening (ARPIT, 2026-12-21): the same quick-sheet start as every full profile, with
 * your own buttons under the stamp. One profile: the private parts (Your lists, vouches you hid) say
 * so on the page itself, so there is no separate visitor's view (ARPIT, 2026-12-21).
 */
export function YouOpening({ p }: { p: Profile }) {
  const { me, name, where, intentLabels } = p;
  const likes = me.interests
    .slice(0, 4)
    .map((i) => interestById[i]?.label ?? i);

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
          In town <b>{SAMPLE.arrives}</b> to <b>{SAMPLE.leaves}</b> · Age
          verified ✓
        </>
      }
      stamp={[
        `${SAMPLE.pastPlans.length} plans done, all went fine`,
        `Vouched for by ${SAMPLE.vouches.length} Vibers`,
      ]}
    >
      <div className={o.actions}>
        <Link href={p.settingsHref} className={`${ph.btn2} ${o.main}`}>
          Edit profile
        </Link>
        <Link
          href={p.settingsHref}
          className={`${ph.btn2} ${o.icon}`}
          aria-label="Settings"
        >
          <HugeiconsIcon icon={Settings01Icon} size={18} strokeWidth={1.8} />
        </Link>
        {/* Vibey's den lives here for now, out of the top line (ARPIT, 2026-12-21) */}
        <VibeyDenButton />
      </div>
    </ProfileOpening>
  );
}
