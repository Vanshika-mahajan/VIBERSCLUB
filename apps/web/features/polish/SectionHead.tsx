"use client";

import s from "./polish.module.css";
import { SHOW_VIBEY, Vibey, type VibeyScene } from "./Vibey";

/** a centred Vibers Connect style heading: tiny eyebrow, a bold first half, a softer second half, a subline */
export function SectionHead({
  eyebrow,
  lead,
  soft,
  sub,
  id,
  as: H = "h2",
  align = "center",
  vibey,
  says,
}: {
  eyebrow?: string;
  lead: string;
  soft: string;
  sub?: string;
  id?: string;
  as?: "h2" | "h3";
  align?: "center" | "left";
  vibey?: VibeyScene;
  says?: string;
}) {
  return (
    <header className={align === "center" ? s.head : `${s.head} ${s.left}`}>
      {vibey && SHOW_VIBEY && (
        <div className={s.vibey}>
          <Vibey scene={vibey} says={says} />
        </div>
      )}
      {eyebrow && <p className={s.eyebrow}>{eyebrow}</p>}
      <H id={id} className={s.two}>
        {lead} <span className={s.soft}>{soft}</span>
      </H>
      {sub && <p className={s.sub}>{sub}</p>}
    </header>
  );
}
