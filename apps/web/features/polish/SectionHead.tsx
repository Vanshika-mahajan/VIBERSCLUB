"use client";

import s from "./polish.module.css";

/** a centred Vibers Connect style heading: tiny eyebrow, a bold first half, a softer second half, a subline */
export function SectionHead({
  eyebrow,
  lead,
  soft,
  sub,
  id,
  as: H = "h2",
  align = "center",
}: {
  eyebrow: string;
  lead: string;
  soft: string;
  sub?: string;
  id?: string;
  as?: "h2" | "h3";
  align?: "center" | "left";
}) {
  return (
    <header className={align === "center" ? s.head : `${s.head} ${s.left}`}>
      <p className={s.eyebrow}>{eyebrow}</p>
      <H id={id} className={s.two}>
        {lead} <span className={s.soft}>{soft}</span>
      </H>
      {sub && <p className={s.sub}>{sub}</p>}
    </header>
  );
}
