"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Settings01Icon } from "@hugeicons/core-free-icons";
import { me as sampleMe, type Viber } from "@/features/phone/data";
import { ProfileSheet } from "@/features/phone/PhoneClub";
import ph from "@/features/phone/phone.module.css";
import o from "@/features/phone/profileOpening.module.css";
import { ProfileOpening } from "@/features/phone/ProfileOpening";
import { areas, interestById } from "@/lib/taxonomy";
import { SAMPLE, type Profile } from "./shared";

const COVER = "/phone/photos/you-cover.webp";

/**
 * Your profile's opening (ARPIT, 2026-12-21): the same quick-sheet start as every full profile, with
 * your own buttons under the stamp, and a way to see your quick sheet the way other Vibers see it.
 */
export function YouOpening({ p }: { p: Profile }) {
  const [peek, setPeek] = useState(false);
  // pages stay mounted after you leave them, so the sheet closes when this page hides
  useEffect(() => () => setPeek(false), []);
  const { me, name } = p;
  const likes = me.interests.slice(0, 4).map((i) => interestById[i]?.label ?? i);
  const line = me.vibe || "No bio. Just vibes.";
  const stamp: [string, string] = [
    `${SAMPLE.pastPlans.length} plans done, all went fine`,
    `Vouched for by ${SAMPLE.vouches.length} Vibers`,
  ];
  // what another Viber gets when they tap your face
  const asSeen: Viber = {
    ...sampleMe,
    name,
    age: SAMPLE.age,
    from: areas[me.area].label,
    line,
    likes: likes.length ? likes : sampleMe.likes,
    vouched: SAMPLE.vouches.length,
    cover: COVER,
  };

  return (
    <>
      <ProfileOpening cover={COVER} name={name} age={SAMPLE.age} tint="b" line={line} tags={likes} stamp={stamp}>
        <div className={o.actions}>
          <Link href={p.settingsHref} className={`${ph.btn2} ${o.main}`}>
            Edit profile
          </Link>
          <Link href={p.settingsHref} className={`${ph.btn2} ${o.icon}`} aria-label="Settings">
            <HugeiconsIcon icon={Settings01Icon} size={18} strokeWidth={1.8} />
          </Link>
          <button type="button" className={ph.btn2} onClick={() => setPeek(true)}>
            See what others see
          </button>
        </div>
      </ProfileOpening>
      {peek && (
        <div className={ph.page}>
          <ProfileSheet v={asSeen} asOther onClose={() => setPeek(false)} />
        </div>
      )}
    </>
  );
}
