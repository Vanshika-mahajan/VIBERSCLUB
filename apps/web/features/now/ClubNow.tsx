"use client";
/* eslint-disable @next/next/no-img-element -- small demo art and sample photos */

import Link from "next/link";
import type { ReactNode } from "react";
import { LiveClub } from "@/features/live/LiveClub";
import { startsIn, useSoonPlans } from "@/features/live/live";
import { events, places } from "@/lib/demo/data";
import { formatWhen, price, vibers } from "@/lib/demo/people";
import { placeLabel } from "@/lib/demo/plans";
import { useDemo } from "@/lib/demo/store";
import { useToday } from "@/lib/demo/useToday";
import { areas, interestById } from "@/lib/taxonomy";
import n from "./now.module.css";

/**
 * The club on one screen, on /preview only (ARPIT, 2026-12-19, after a reference mockup): a big
 * picture with Vibey, four doors into the club, Vibey's idea for right now, then rails you swipe
 * sideways (plans, Vibers, events, places). Nothing folds; every part is in view as you scroll.
 */
export function ClubNow() {
  const me = useDemo((s) => s.me);
  const vibe = me.interests.slice(0, 3).map((id) => interestById[id]?.label ?? id);
  return (
    <div className={n.page}>
      <section className={n.hero} data-tone="dark" aria-labelledby="now-title">
        <img className={n.heroImg} src="/home/sections/plans-bonfire.webp" alt="" />
        <div className={n.heroText}>
          <p className={n.hi}>Hey {me.name},</p>
          <h1 id="now-title" className={n.title}>
            Your people are <em>out tonight</em>
          </h1>
          <p className={n.sub}>Plans starting soon, Vibers on your dates and a fire with your name on it.</p>
          <Link href="/profile" className={n.dna}>
            <span className={n.dnaLabel}>Your vibe</span>
            <span>{vibe.join(" · ")}</span>
            <span aria-hidden="true">›</span>
          </Link>
        </div>
        <img className={n.vibey} src="/vibey/loop-still.webp" alt="" />
      </section>

      <nav className={n.doors} aria-label="Into the club">
        <Door href="/home#plans" label="Quick plans" icon={<IconFire />} hot />
        <Door href="/home#vibers-like-you" label="Vibers" icon={<IconPeople />} />
        <Door href="/home#events" label="Events" icon={<IconMusic />} />
        <Door href="/home#explore" label="Explore" icon={<IconPeak />} />
      </nav>

      <VibeyIdea />

      <div className={n.live}>
        <LiveClub title="Happening now" />
      </div>

      <Rail title="Vibers on your dates" more="/home#vibers-like-you">
        {vibers.slice(0, 8).map((v) => (
          <Link key={v.id} href={`/vibers/${v.id}`} className={n.person}>
            <span className={n.personPic}>
              {v.photoUrl && <img src={v.photoUrl} alt="" style={{ objectPosition: v.photoPosition }} loading="lazy" />}
              <span className={n.here}>{v.status === "local" ? "Local" : "Visiting"}</span>
            </span>
            <span className={n.cardBody}>
              <span className={n.cardTitle}>{v.name.split(" ")[0]}</span>
              <span className={n.cardMeta}>{v.role}</span>
              <span className={n.tags}>
                {v.interests.slice(0, 2).map((i) => (
                  <span key={i} className={n.tag}>
                    {interestById[i]?.label ?? i}
                  </span>
                ))}
              </span>
            </span>
          </Link>
        ))}
      </Rail>

      <EventsRail />

      <Rail title="Places worth the walk" more="/home#explore">
        {places.slice(0, 8).map((p) => (
          <Link key={p.id} href="/home#explore" className={n.place}>
            {p.photoUrl && <img src={p.photoUrl} alt="" loading="lazy" />}
            <span className={n.placeText}>
              <span className={n.cardTitle}>{p.name}</span>
              <span className={n.cardMeta}>
                {p.kind} · {areas[p.area].label}
              </span>
            </span>
          </Link>
        ))}
      </Rail>

      <Link href="/home#day-plans" className={n.plan}>
        <img src="/vibey/pose-trail.webp" alt="" />
        <span>Let Vibey plan my day</span>
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}

function Door({ href, label, icon, hot = false }: { href: string; label: string; icon: ReactNode; hot?: boolean }) {
  return (
    <Link href={href} className={`${n.door} ${hot ? n.doorHot : ""}`}>
      {icon}
      <span>{label}</span>
    </Link>
  );
}

function VibeyIdea() {
  const { plans, now } = useSoonPlans();
  const p = plans[0];
  return (
    <aside className={n.idea} aria-label="An idea from Vibey">
      <img src="/vibey/pose-wave.webp" alt="" />
      <div>
        <p className={n.ideaHead}>A little idea from Vibey</p>
        <p className={n.ideaLine}>
          {p && now ? (
            <>
              {p.title}, {placeLabel(p)}. {startsIn(p, now)}. Want in?
            </>
          ) : (
            "A slow café, a sunset walk and a bonfire with new people?"
          )}
        </p>
      </div>
      <Link href="/home#plans" className={n.ideaGo} aria-label="See the plan">
        ▶
      </Link>
    </aside>
  );
}

function EventsRail() {
  const today = useToday();
  const list = [...events].sort((a, b) => a.dayOffset - b.dayOffset).slice(0, 8);
  return (
    <Rail title="This week in the club" more="/home#events">
      {list.map((e) => (
        <Link key={e.id} href="/home#events" className={n.event}>
          {e.photoUrl && <img src={e.photoUrl} alt="" loading="lazy" />}
          <span className={n.eventText}>
            <span className={n.when}>{today ? formatWhen(e, today) : " "}</span>
            <span className={n.cardTitle}>{e.title}</span>
            <span className={n.cardMeta}>
              {e.meetingPoint} · {price(e)}
            </span>
          </span>
        </Link>
      ))}
    </Rail>
  );
}

function Rail({ title, more, children }: { title: string; more: string; children: ReactNode }) {
  return (
    <section className={n.rail} aria-label={title}>
      <div className={n.railHead}>
        <h2>{title}</h2>
        <Link href={more}>See all</Link>
      </div>
      <div className={n.track}>{children}</div>
    </section>
  );
}

const svg = { width: 30, height: 30, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const IconFire = () => (
  <svg {...svg}>
    <path d="M12 3c1 3 4 4.5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8Z" />
    <path d="M5 21h14" />
  </svg>
);
const IconPeople = () => (
  <svg {...svg}>
    <circle cx="9" cy="8" r="3" />
    <circle cx="17" cy="9" r="2.4" />
    <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 5.5 2 5.5 5" />
  </svg>
);
const IconMusic = () => (
  <svg {...svg}>
    <path d="M9 18V5l11-2v13" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="17.5" cy="16" r="2.5" />
  </svg>
);
const IconPeak = () => (
  <svg {...svg}>
    <path d="m2 20 7-12 4 6 3-4 6 10Z" />
    <path d="m7.5 10.5 1.5 1 1.5-1" />
  </svg>
);
