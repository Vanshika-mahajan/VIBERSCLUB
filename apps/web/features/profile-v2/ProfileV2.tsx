"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { LockIcon, Settings01Icon } from "@hugeicons/core-free-icons";
import { Avatar } from "@/components/ui";
import { ProfileLists } from "@/features/profile/ProfileLists";
import { VibeySeal } from "@/features/vibey3d/moments";
import { useInPreview } from "@/features/polish/polish";
import { YouOpening } from "./YouOpening";
import { Chapters, Checks, MainAction, OptionSwitcher, SAMPLE, useProfile } from "./shared";
import s from "./profileV2.module.css";

/**
 * Option A, "The Feature" (ARPIT, 2026-12-12, from their reference mock): the profile as a magazine
 * feature about one Viber. A cover with the name set like a masthead, the vibe as a pull quote, big
 * figures, chapter tabs I to V, and an espresso members' card beside them. ARPIT picked it for
 * /profile on 2026-12-13; it keeps the old profile's albums, posts and private lists.
 */
export function ProfileV2() {
  const p = useProfile();
  const { me, name, tags, intentLabels, where, figures } = p;
  const Name = p.polish ? "h1" : "h2";

  return (
    <article className={s.page} aria-labelledby="pv2-name">
      {p.polish && <OptionSwitcher current="A" />}
      {/* opens like the quick sheet, the same as every full profile (ARPIT, 2026-12-21) */}
      {!p.polish && <YouOpening p={p} />}

      {/* the cover: a full-bleed photo (a fresh one; the chapter clip still was used elsewhere) */}
      <div className={`${s.cover} vc-bleed`} data-tone="dark">
        {/* eslint-disable-next-line @next/next/no-img-element -- a fixed demo photo */}
        <img src="/phone/photos/you-feature.webp" alt="" className={s.coverImg} />
      </div>

      {/* masthead: portrait, name, where and when, one action */}
      <header className={s.mast}>
        <div className={s.portrait}>
          <Avatar name={name} size={168} className={s.portraitImg} />
        </div>
        <div className={s.mastText}>
          <p className={s.kicker}>{where}</p>
          {/* the opening holds the page's h1; the option previews have no opening */}
          <Name id="pv2-name" className={s.name}>{name}</Name>
          <p className={s.when}>
            In town <b>{SAMPLE.arrives}</b> to <b>{SAMPLE.leaves}</b>
            <span className={s.dot} aria-hidden="true">·</span>
            {SAMPLE.age} <span className={s.tick} aria-label="age verified">✓</span>
          </p>
        </div>
        <div className={s.actions}>
          <div className={s.actionRow}>
            <MainAction p={p} />
            {!p.asViber && (
              <Link href={p.settingsHref} className={s.gear} aria-label="Settings">
                <HugeiconsIcon icon={Settings01Icon} size={18} strokeWidth={1.8} />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* the vibe as a pull quote, interests as an index line */}
      <section className={s.quoteWrap} aria-label="Vibe">
        <blockquote className={s.quote}>
          <span className={s.mark} aria-hidden="true">&ldquo;</span>
          {me.vibe || "No bio. Just vibes."}
        </blockquote>
        <p className={s.index}>
          {tags.map((t) => (
            <span key={t} className={s.tag}>{t}</span>
          ))}
          {intentLabels.map((l) => (
            <span key={l} className={s.intent}>{l}</span>
          ))}
        </p>
      </section>

      {/* the numbers, set like a magazine's figures */}
      <dl className={s.figures}>
        {figures.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{String(f.n).padStart(2, "0")}</dd>
          </div>
        ))}
      </dl>

      <div className={s.body}>
        <Chapters p={p} id="pv2" className={s.main} />

        {/* the members' card and the checks behind it */}
        <aside className={s.aside} aria-label={`Trust certificate of ${name}`}>
          <MemberCard name={name} />
          <Checks p={p} />
        </aside>
      </div>

      {/* your saved things: only you see them, so they hide when viewing as a Viber */}
      {!p.asViber && (
        <section aria-labelledby="pv2-lists" className={s.lists}>
          <h2 id="pv2-lists" className={s.h2}>
            Your lists
            <span className={s.onlyYou}>
              <HugeiconsIcon icon={LockIcon} size={13} /> Only you can see this
            </span>
          </h2>
          <ProfileLists />
        </section>
      )}
    </article>
  );
}

/** the espresso members' card with the CHECKED stamp */
export function MemberCard({ name, className }: { name: string; className?: string }) {
  // /preview: a gold foil Vibey seal in place of the CHECKED stamp (ARPIT, 2026-12-15)
  const preview = useInPreview();
  return (
    <div className={`${s.card} ${preview ? s.sealed : ""} ${className ?? ""}`} data-tone="dark">
      <div className={s.cardTop}>
        <span className={s.cardBrand}>Vibers Club</span>
        <span className={s.cardNo}>No. {SAMPLE.memberNo}</span>
      </div>
      <p className={s.cardName}>{name}</p>
      <dl className={s.cardFacts}>
        <div>
          <dt>Member since</dt>
          <dd>{SAMPLE.since}</dd>
        </div>
        <div>
          <dt>Age</dt>
          <dd>{SAMPLE.age}, verified</dd>
        </div>
      </dl>
      {preview ? <VibeySeal /> : (
      <svg className={s.stamp} viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="40" cy="40" r="29" fill="none" stroke="currentColor" strokeWidth="0.8" />
        <text x="40" y="37" textAnchor="middle">CHECKED</text>
        <text x="40" y="50" textAnchor="middle">2026</text>
      </svg>
      )}
    </div>
  );
}
