"use client";

import { SectionHead } from "./SectionHead";
import s from "./polish.module.css";

/** the club's promise in three columns, after Vibers Connect's "A stay that already feels like yours" */
const POINTS = [
  { n: "01", title: "Verified Vibers", line: "Real people, checked. No ghosts, no bots, no weird vibes." },
  { n: "02", title: "Venues with soul", line: "Events only happen at Vibers Connect verified places, with staff who show up." },
  { n: "03", title: "Plans over profiles", line: "Skip the endless scrolling. Say yes to a sunset, meet people there." },
];

export function Promise() {
  return (
    <section aria-labelledby="promise-title" className={s.promise}>
      <SectionHead id="promise-title" eyebrow="Our promise" lead="A trip that" soft="already feels like yours." />
      <ol className={s.points}>
        {POINTS.map((p) => (
          <li key={p.n}>
            <span className={s.pointN} aria-hidden="true">
              {p.n}
            </span>
            <h3 className={s.pointTitle}>{p.title}</h3>
            <p className={s.pointLine}>{p.line}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
