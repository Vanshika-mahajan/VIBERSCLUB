"use client";

import { useTripFacts } from "@/features/placefirst/facts";
import Link from "next/link";
import { useState } from "react";
import { toast } from "@/components/ui";
import { byId, plans, vibers } from "./data";
import s from "./phone.module.css";
import o from "./profileOpening.module.css";
import { ProfileOpening } from "./ProfileOpening";
import { phoneExtras } from "./profiles";

const bg = (url: string) => ({ backgroundImage: `url(${url})` });

/**
 * The full profile of a Viber from the club Home (/people/[id], ARPIT 2026-12-21). It opens like the
 * quick sheet, then the rest: their photos, plans they're in, trip stickers and what Vibers said.
 */
export function PhoneProfile({ id }: { id: string }) {
  // only what we know about your trip (no conflicts, 2026-12-22)
  const facts = useTripFacts();
  const v = vibers.find((x) => x.id === id);
  const x = phoneExtras[id];
  const [said, setSaid] = useState(false);

  if (!v || !x) {
    return (
      <div>
        <h1 className="display text-3xl">Profile not found</h1>
        <p className="mt-2 text-muted">
          They may have left the club.{" "}
          <Link href="/home" className="link">
            Back to the club
          </Link>
        </p>
      </div>
    );
  }

  const theirs = plans.filter((p) => p.host === id || p.going.includes(id));

  return (
    <div>
      <Link href="/home" className="link mb-4 inline-flex text-sm">
        ← Back to the club
      </Link>

      <ProfileOpening
        cover={v.cover}
        name={v.name}
        age={v.age}
        tint={v.tint}
        line={`${v.line} From ${v.from}.`}
        tags={v.likes}
        stamp={[v.hosted ? `Hosted ${v.hosted} ${v.hosted === 1 ? "plan" : "plans"}, all went fine` : "Hasn't hosted yet", `Vouched for by ${v.vouched} Vibers`]}
      >
        <div className={o.actions}>
          <button
            type="button"
            className={s.btn2}
            aria-pressed={said}
            onClick={() => {
              setSaid(true);
              toast(`Said hi to ${v.name}. Your move is done.`);
            }}
          >
            {said ? "Said hi" : "Say hi"}
          </button>
          <span className={s.k}>{facts.where ? `In ${facts.where}${facts.hasDates ? " on your dates" : ""}.` : ""} Speaks {x.speaks.join(", ")}.</span>
        </div>
      </ProfileOpening>

      <div className={`${s.page} ${o.rest}`}>
        <section aria-labelledby="pp-photos">
          <div className={`${s.row} ${s.head} ${o.headGap}`}>
            <h2 id="pp-photos">From their camera roll</h2>
          </div>
          <ul className={o.photos}>
            {x.photos.map((p, i) => (
              <li key={p}>
                <div style={bg(p)} role="img" aria-label={`${v.name}'s photo ${i + 1}`} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="pp-plans">
          <div className={`${s.row} ${s.head} ${o.headGap}`}>
            <h2 id="pp-plans">Plans they&apos;re in</h2>
          </div>
          {theirs.length ? (
            <ul className={o.list}>
              {theirs.map((p) => (
                <li key={p.id}>
                  <b>{p.title}</b>
                  <span className={s.k}>
                    {p.host === id ? "Hosting" : `With ${byId(p.host).name}`} · {p.when}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={s.k}>Nothing on yet. Ask what they&apos;re up to.</p>
          )}
        </section>

        <section aria-labelledby="pp-trips">
          <div className={`${s.row} ${s.head} ${o.headGap}`}>
            <h2 id="pp-trips">Trip stickers</h2>
            <span className={s.k}>
              {v.trips.length} {v.trips.length === 1 ? "trip" : "trips"}
            </span>
          </div>
          <ul className={s.stickers}>
            {v.trips.map((t) => (
              <li key={t.place} style={bg(t.pic)}>
                <span>{t.place}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="pp-say">
          <div className={`${s.row} ${s.head} ${o.headGap}`}>
            <h2 id="pp-say">What Vibers say</h2>
          </div>
          <ul className={o.list}>
            {x.vouches.map((q) => (
              <li key={q.from}>
                <span>&ldquo;{q.text}&rdquo;</span>
                <span className={s.k}>
                  {byId(q.from).name}, after {q.plan}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <p className={o.flag}>
          <Link href="/home#safe" className="link">
            Raise a flag
          </Link>
        </p>
      </div>
    </div>
  );
}
