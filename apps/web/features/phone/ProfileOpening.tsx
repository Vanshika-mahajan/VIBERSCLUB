import type { ReactNode } from "react";
import s from "./phone.module.css";
import o from "./profileOpening.module.css";

const initialsOf = (name: string) => {
  const w = name.trim().split(/\s+/);
  return (w.length > 1 ? w[0][0] + w[1][0] : name.slice(0, 2)).toUpperCase();
};

/**
 * The quick sheet's opening, used at the top of every full profile (ARPIT, 2026-12-21): the cover
 * photo edge to edge, the round initials over it, then name and age, one line, tags and the trust stamp.
 */
export function ProfileOpening({
  cover,
  name,
  age,
  tint = "a",
  line,
  tags,
  stamp,
  kicker,
  meta,
  chips = [],
  children,
}: {
  cover?: string;
  name: string;
  age: number;
  tint?: string;
  line: string;
  tags: string[];
  /** the stamp's two lines under "ID and age checked" */
  stamp: [string, string];
  /** a small line above the name, such as where they are staying */
  kicker?: string;
  /** a line under the name, such as dates */
  meta?: ReactNode;
  /** outlined chips after the tags, such as what they are here for */
  chips?: string[];
  children?: ReactNode;
}) {
  return (
    <section className={`${s.page} ${o.opening}`} aria-label={`${name}, at a glance`}>
      <div className={`${s.profCover} ${o.cover}`} style={cover ? { backgroundImage: `url(${cover})` } : undefined} />
      <div className={o.body}>
        <div className={s.prof}>
          <span className={`${s.av} ${s.xl}`} data-tint={tint} aria-hidden="true">
            {initialsOf(name)}
          </span>
          {kicker && <p className={o.kicker}>{kicker}</p>}
          <h1 className={o.name}>
            {name}, {age}
          </h1>
          {meta && <p className={o.meta}>{meta}</p>}
          <p>{line}</p>
          <div className={s.tags}>
            {tags.map((t) => (
              <span key={t} className={s.tag}>
                {t}
              </span>
            ))}
            {chips.map((c) => (
              <span key={c} className={o.chip}>
                {c}
              </span>
            ))}
          </div>
        </div>
        <div className={s.stamp}>
          <span className={s.seal} aria-hidden="true">
            Trust
            <br />
            cert
          </span>
          <b>ID and age checked</b>
          <span>{stamp[0]}</span>
          <span>{stamp[1]}</span>
        </div>
        {children}
      </div>
    </section>
  );
}
