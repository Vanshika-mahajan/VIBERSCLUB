"use client";

import { Chapters, Checks, MainAction, OptionSwitcher, SAMPLE, ViewAs, useProfile } from "./shared";
import base from "./profileV2.module.css";
import s from "./options.module.css";

/**
 * Option B, "The Letter" (ARPIT, 2026-12-12): a members' club page set centred like a letterpress
 * invitation. A monogram crest, the name, the vibe, then an espresso band of figures and a framed
 * certificate of good standing. Quiet, symmetrical, no cover photo.
 */
export function ProfileLetter() {
  const p = useProfile();
  const { me, name, tags, intentLabels, where, figures } = p;
  const initial = name.charAt(0).toUpperCase();

  return (
    <article className={base.page} aria-labelledby="pl-name">
      <OptionSwitcher current="B" />

      <header className={s.letterHead}>
        <svg className={s.crest} viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <path id="pl-ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
          </defs>
          <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="100" cy="100" r="62" fill="none" stroke="currentColor" strokeWidth="1" />
          <text className={s.crestRing}>
            <textPath href="#pl-ring" startOffset="0">
              VIBERS CLUB · MEMBER NO. {SAMPLE.memberNo} · MANALI · EST. 2026 ·
            </textPath>
          </text>
          <text x="100" y="124" textAnchor="middle" className={s.crestInitial}>
            {initial}
          </text>
        </svg>

        <p className={s.letterKicker}>{where}</p>
        <h1 id="pl-name" className={s.letterName}>{name}</h1>
        <p className={s.letterLine}>
          In town {SAMPLE.arrives} to {SAMPLE.leaves} · {SAMPLE.age}, age verified
        </p>

        <hr className={s.flourish} />

        <p className={s.letterVibe}>&ldquo;{me.vibe || "No bio. Just vibes."}&rdquo;</p>
        <p className={s.letterTags}>
          {[...tags, ...intentLabels].map((t, i) => (
            <span key={t}>
              {i > 0 && <span aria-hidden="true" className={s.sep}>·</span>}
              {t}
            </span>
          ))}
        </p>

        <div className={s.letterActions}>
          <MainAction p={p} />
          <ViewAs p={p} />
        </div>
      </header>

      {/* the figures on an espresso band */}
      <div className={`${s.band} vc-bleed`} data-tone="dark">
        <dl className={s.bandInner}>
          {figures.map((f) => (
            <div key={f.label}>
              <dd>{f.n}</dd>
              <dt>{f.label}</dt>
            </div>
          ))}
        </dl>
      </div>

      <div className={s.letterBody}>
        <Chapters p={p} id="pl" className={s.letterChapters} />

        {/* a framed certificate of good standing */}
        <section className={s.certificate} aria-label={`Trust certificate of ${name}`}>
          <p className={s.certKicker}>Vibers Club</p>
          <h2 className={s.certTitle}>Certificate of good standing</h2>
          <p className={s.certFor}>
            This is to say <b>{name}</b> has been a member since {SAMPLE.since} and checks out.
          </p>
          <div className={s.certChecks}>
            <Checks p={p} title="Checked by the club" />
          </div>
          <p className={s.certSign}>
            <span>The Vibers Club desk</span>
            <span>No. {SAMPLE.memberNo}</span>
          </p>
        </section>
      </div>
    </article>
  );
}
