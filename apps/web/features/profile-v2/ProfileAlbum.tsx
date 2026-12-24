"use client";

import { MemberCard } from "./ProfileV2";
import { Chapters, Checks, MainAction, OptionSwitcher, SAMPLE, ViewAs, useProfile } from "./shared";
import base from "./profileV2.module.css";
import s from "./options.module.css";

/**
 * Option D, "The Album" (ARPIT, 2026-12-12): photo-led. The cover is a collage of the Viber's own
 * photos with an ivory band cutting across it that carries the name. A sage band holds the vibe
 * (sage is for people), the figures read as one sentence, then chapters beside the members' card.
 */
export function ProfileAlbum() {
  const p = useProfile();
  const { me, name, tags, intentLabels, where, figures } = p;
  const [plans, met, vouches, stayed] = figures.map((f) => f.n);

  return (
    <article className={base.page} aria-labelledby="pa-name">
      <OptionSwitcher current="D" />

      <div className={`${s.album} vc-bleed`}>
        <div className={s.collage} aria-hidden="true">
          {SAMPLE.photos.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- fixed demo photos
            <img key={src} src={src} alt="" className={s[`tile${i}`]} />
          ))}
        </div>
        <div className={s.albumBand}>
          <div className={s.albumBandInner}>
            <h1 id="pa-name" className={s.albumName}>{name}</h1>
            <div className={s.albumMeta}>
              <p>{where}</p>
              <p>
                In town {SAMPLE.arrives} to {SAMPLE.leaves} · {SAMPLE.age} <span className={base.tick}>✓</span>
              </p>
            </div>
            <div className={s.albumActions}>
              <MainAction p={p} />
              <ViewAs p={p} />
            </div>
          </div>
        </div>
      </div>

      {/* the vibe on a sage band */}
      <section className={`${s.sageBand} vc-bleed`} aria-label="Vibe">
        <div className={s.sageInner}>
          <p className={s.sageLabel}>The vibe</p>
          <p className={s.sageVibe}>{me.vibe || "No bio. Just vibes."}</p>
          <p className={s.sageTags}>
            {[...tags, ...intentLabels].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </p>
        </div>
      </section>

      <p className={s.sentence}>
        So far: <b>{plans}</b> plans done, <b>{met}</b> Vibers met, <b>{vouches}</b> vouches, and <b>{stayed}</b> places
        stayed at. Not bad for a week.
      </p>

      <div className={base.body}>
        <Chapters p={p} id="pa" className={base.main} />
        <aside className={base.aside} aria-label={`Trust certificate of ${name}`}>
          <MemberCard name={name} />
          <Checks p={p} />
        </aside>
      </div>
    </article>
  );
}
