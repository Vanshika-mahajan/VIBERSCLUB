"use client";

import { MemberCard } from "./ProfileV2";
import { Chapters, Checks, MainAction, OptionSwitcher, SAMPLE, ViewAs, useProfile } from "./shared";
import base from "./profileV2.module.css";
import s from "./options.module.css";

/**
 * Option C, "The Split" (ARPIT, 2026-12-12): a fashion-lookbook spread. On wide screens a tall photo
 * column with the name on an espresso block stays put on the left while the right column scrolls
 * through the vibe, figures, members' card and chapters. On phones the photo sits on top.
 */
export function ProfileSplit() {
  const p = useProfile();
  const { me, name, tags, intentLabels, where, figures } = p;

  return (
    <article className={base.page} aria-labelledby="ps-name">
      <OptionSwitcher current="C" />

      <div className={s.split}>
        <div className={s.splitLeft}>
          <div className={s.splitPhoto}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a fixed demo photo */}
            <img src={SAMPLE.photos[1]} alt="" />
          </div>
          <div className={s.splitPlate} data-tone="dark">
            <p className={s.plateKicker}>{where}</p>
            <h1 id="ps-name" className={s.plateName}>{name}</h1>
            <p className={s.plateLine}>
              {SAMPLE.arrives} to {SAMPLE.leaves} · {SAMPLE.age}
              <span className={s.plateTick}> ✓ age verified</span>
            </p>
          </div>
        </div>

        <div className={s.splitRight}>
          <div className={s.splitActions}>
            <MainAction p={p} />
            <ViewAs p={p} />
          </div>

          <p className={s.splitVibe}>{me.vibe || "No bio. Just vibes."}</p>
          <p className={base.index}>
            {tags.map((t) => (
              <span key={t} className={base.tag}>{t}</span>
            ))}
            {intentLabels.map((l) => (
              <span key={l} className={base.intent}>{l}</span>
            ))}
          </p>

          <dl className={s.splitFigures}>
            {figures.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.n}</dd>
              </div>
            ))}
          </dl>

          <section className={s.splitCard} aria-label={`Trust certificate of ${name}`}>
            <MemberCard name={name} />
            <Checks p={p} />
          </section>

          <Chapters p={p} id="ps" className={s.splitChapters} />
        </div>
      </div>
    </article>
  );
}
