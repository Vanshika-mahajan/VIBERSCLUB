"use client";

import { useTripFacts } from "@/features/placefirst/facts";
import { Block, useBlock } from "@/features/bar/block";
import { Perched } from "@/features/polish/Vibey";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import CircularCarousel from "@/components/reactbits/CircularCarousel";
import { portrait } from "@/features/club/shared";
import { HealthStatus } from "@/components/HealthStatus";
import { Section } from "@/components/ui";
import { Chapter } from "./Chapter";
import { useInPreview, usePolish } from "@/features/polish/polish";
import { Promise as ClubPromise } from "@/features/polish/Promise";
import { VerifiedBand } from "@/features/polish/VerifiedBand";
import { EventCard } from "@/features/events/EventCard";
import { hashtag, interpret } from "@/features/discover/interpret";
import { discover } from "@/features/discover/rank";
import { roadmaps, places } from "@/lib/demo/data";
import { allEvents, vibers } from "@/lib/demo/people";
import { actions, useDemo } from "@/lib/demo/store";
import { WhoJoins } from "@/features/trust/WhoJoins";
import { PhoneTop } from "@/features/phone/PhoneClub";
import { TripBar } from "@/features/phone/TripStart";
import { usePhone } from "@/features/phone/phone";
import { LiveClub } from "@/features/live/LiveClub";
import { useDaily } from "@/features/daily/daily";
import { TodayInTheClub } from "@/features/daily/Today";
import { useStep } from "@/features/daily/NextDemo";
import { TripSoFar } from "@/features/trip/TripSoFar";
import { OPEN_TAB } from "./tabs/sections";
import { areas, interestById } from "@/lib/taxonomy";

const noop = () => () => {};

/**
 * The body of Home under the opening, in the chapters the contents list: I your vibe and requests
 * (its title is the last frame of the opening), a quick post, II Vibers like you, III this week and
 * IV day plans, each opening on a photograph that gathers out of stardust; then the system status.
 */
/** the parts of HomeSections, for Home's tabs, which show one at a time */
export type HomePart = "your-vibe" | "vibers-like-you" | "this-week" | "day-plans";

export function HomeSections({
  post,
  only,
  opener,
}: {
  post?: ReactNode;
  /** just this part, without the footer (Home's tabs) */
  only?: HomePart;
  /** draws a chapter's opener in place of its illustration */
  opener?: (id: HomePart, n: string, title: string) => ReactNode;
}) {
  const show = (id: HomePart) => !only || only === id;
  const block = useBlock();
  const polish = usePolish();
  const todayOn = useDaily();
  const phoneOn = usePhone();
  // step 9 (demo): the pass comes back into Your trip, even beside Today in the club
  const filled = useStep(9);
  const open = (id: HomePart, n: string, title: string, img: string, y: number) =>
    opener ? opener(id, n, title) : <Chapter n={n} title={title} img={img} y={y} />;
  const me = useDemo((s) => s.me);
  const hosted = useDemo((s) => s.hosted);
  const connections = useDemo((s) => s.connections);
  const blocked = useDemo((s) => s.blocked);
  const requests = Object.entries(connections).filter(([, c]) => c === "incoming").length;

  // Vibers like you: the same ranking as Discover, run on your own vibe and interests
  const likeYou = useMemo(() => {
    const t = interpret(me.vibe, { added: me.interests, removed: [] });
    return discover(t, vibers.filter((v) => !blocked.includes(v.id)), 10).matches.slice(0, 10);
  }, [me, blocked]);
  // the ring is drawn in the browser only (its fallback portraits are drawn on a canvas)
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const ring = useMemo(
    () =>
      mounted
        ? likeYou.map((m) => ({
            src: m.viber.photoUrl || portrait(m.viber.name),
            fallback: portrait(m.viber.name),
            alt: m.viber.name,
            title: m.viber.name,
            subtitle: m.shared.slice(0, 2).join(" · ") || areas[m.viber.area].label,
          }))
        : [],
    [likeYou, mounted],
  );
  const upcoming = useMemo(() => {
    const mine = new Set(me.interests);
    return allEvents(hosted)
      .filter((e) => e.dayOffset <= 6)
      .sort((a, b) => b.interests.filter((i) => mine.has(i)).length - a.interests.filter((i) => mine.has(i)).length || a.dayOffset - b.dayOffset)
      .slice(0, 3);
  }, [me.interests, hosted]);

  return (
    <div>
      {show("your-vibe") && (
      <>
      {/* /preview/phone: your trip first, at the top of chapter I, so it can always be scrolled back to
          (above the chapters it was out of reach once they locked; ARPIT, 2026-12-20) */}
      <Block id="tripbar">
      {phoneOn && <TripBar />}
      </Block>
      {/* the bottom-bar demo leaves the clip and its line out of Your trip (ARPIT, 2026-12-21) */}
      <Block id="cover">
      {/* ARPIT's mountain clips open the chapter like every other tab (2026-12-09) */}
      {opener?.("your-vibe", "I", "Your vibe")}
      </Block>
      <section id="your-vibe" aria-label="Your vibe" className="scroll-mt-6">
        {/* /preview only: Live club, what is happening in the club right now (2026-12-19) */}
        {/* /preview/daily only: three new things every day (2026-12-19) */}
        {/* /preview/phone only: the phone templates on top, every feature below (ARPIT, 2026-12-20) */}
        {phoneOn && <PhoneTop pass={!todayOn || filled} />}
        <Block id="today">
        {todayOn && <TodayInTheClub />}
        <Block id="t-live">
        <LiveClub />
        </Block>
        </Block>
        {/* three separate cards, each with its own job; each folds open and shut from its title (ARPIT, 2026-12-09) */}
        <Block id="trip">
        <Perched tab="your-vibe">
        <div className="grid items-start gap-5 md:grid-cols-3">
          <Card n="1" title="Your vibe" id="vibe" tone="espresso" line="No bios. Just vibes." className="md:col-span-2">
            <div className="flex flex-1 flex-col p-5 md:p-6">
              <p className="font-display text-[1.35rem] leading-[1.1] font-semibold tracking-[-0.02em] text-ink md:text-[1.7rem]">&ldquo;{me.vibe}&rdquo;</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {me.interests.map((i) => (
                  <span key={i} className="chip">
                    {hashtag(interestById[i].label)}
                  </span>
                ))}
              </div>
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                <Link href="/profile/settings" className="btn-ghost">
                  Edit vibe
                </Link>
                <Link href="/discover" className="link self-center text-sm">
                  Find people like this <span className="arrow" aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </Card>

          <Card n="2" title="Connections" id="connections" tone="ink" line="They said hi. Say yes back.">
            <div className="flex flex-1 flex-col p-5 md:p-6">
              <p className="font-display text-[3rem] leading-none font-bold">{requests}</p>
              <p className="mt-2 text-lg font-medium text-ink">{requests === 1 ? "person wants to connect" : "people want to connect"}</p>
              {!todayOn && <p className="mt-1 text-sm text-ink2">Chats open only when you both say yes.</p>}
              <div className="mt-auto pt-6">
                <Link href="/chats" className="btn-ghost">
                  Open chats <span className="arrow" aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </Card>

          <Card n="3" title="Your trip" id="trip" tone="sage" line="Tell us when. We'll find who." className="md:col-span-3">
            <YourTrip />
          </Card>
        </div>
        </Perched>
        </Block>
      </section>
      </>
      )}

      {show("your-vibe") && post && !block && <div id="post" className="mt-16 scroll-mt-6">{post}</div>}
      {/* /preview only: the club's promise, after Vibers Connect's numbered points */}
      {show("your-vibe") && polish && !block && (
        <>
          <ClubPromise />
          <VerifiedBand onSafe={() => window.dispatchEvent(new CustomEvent(OPEN_TAB, { detail: "safe" }))} />
        </>
      )}

      {show("vibers-like-you") && (
      <Section id="vibers-like-you" title="Vibers like you" opener={open("vibers-like-you", "II", "Vibers like you", "/home/chapter-vibers.webp", 0.5)} action={<Link href="/discover" className="link text-sm">Discover <span className="arrow" aria-hidden="true">→</span></Link>}>
        {/* relevant profiles on a slowly turning ring: drag to spin, click one to bring it to the front */}
        <div className="relative -mx-4 h-[380px] md:mx-0 md:h-[440px]">
          {ring.length > 0 && (
            <CircularCarousel
              items={ring}
              ariaLabel="Vibers like you"
              preset="cylinder"
              intro="rise"
              cardWidth={190}
              aspectRatio={0.78}
              gap={22}
              speed={9}
              depthFade={0.6}
              fadeColor="#f7f2e8"
              innerShade={0.35}
              cornerRadius={2}
              captions
            />
          )}
        </div>
        <ul className="sr-only">
          {likeYou.map((m) => (
            <li key={m.viber.id}>
              {m.viber.name}, {areas[m.viber.area].label}. You share {m.shared.join(", ")}.
            </li>
          ))}
        </ul>
      </Section>
      )}

      {show("this-week") && (
      <Section id="this-week" title="This week" opener={open("this-week", "III", "This week", "/home/chapter-this-week.webp", 0.45)} action={<Link href="/events" className="link text-sm">All events <span className="arrow" aria-hidden="true">→</span></Link>}>
        {/* asymmetric: the closest match leads, larger; the next two stack beside it */}
        <Perched tab="this-week" side="left">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr] md:gap-10">
          {upcoming.map((e, i) => (
            <div key={e.id} className={i === 0 ? "md:row-span-2" : ""}>
              <EventCard e={e} compact={i > 0} lead={i === 0} />
            </div>
          ))}
        </div>
        </Perched>
      </Section>
      )}

      {show("day-plans") && (
      <Section id="day-plans" title="Day plans" opener={open("day-plans", "IV", "Day plans", "/home/chapter-day-plans.webp", 0.5)} action={<Link href="/explore" className="link text-sm">Places <span className="arrow" aria-hidden="true">→</span></Link>}>
        <Perched tab="day-plans">
        <div className="vc-panel vc-panel--olive">
        <ol className="border-t border-line2">
          {roadmaps.map((r, i) => (
            <li key={r.id} className="border-b border-line2">
              <Link href={`/explore#${r.id}`} className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-4 py-5 md:grid-cols-[4rem_minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-center md:gap-8">
                <span className="vc-num font-display text-lg font-bold">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <b className="block font-display text-xl leading-tight font-bold tracking-[-0.02em] md:text-2xl">{r.title}</b>
                  <small className="text-sm text-muted">{r.summary}</small>
                </span>
                <span className="hidden text-sm text-ink2 md:block">{r.stops.map((s) => places.find((p) => p.id === s.placeId)?.name).join(" → ")}</span>
                <span className="vc-go" aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ol>
        </div>
        </Perched>
      </Section>
      )}

      {!only && (
      <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-ink pt-4 text-sm text-muted">
        <span>Design preview: everyone here is a fictional sample Viber. </span>
        <span className="flex items-center gap-2">
          <HealthStatus label={<span className="kicker">System status</span>} />
        </span>
      </footer>
      )}
    </div>
  );
}

/** a card's title strip: a number and the card's name, in its own colour so each card reads apart */
/** one of Your vibe's cards: its number, title and a line saying what it is for; the title folds it open and shut */
function Card({ n, title, id, tone, line, className = "", children }: { n: string; title: string; id: string; tone: "espresso" | "sage" | "ink"; line: string; className?: string; children: ReactNode }) {
  // shut when the tab opens, so the three titles read at a glance (ARPIT, 2026-12-09)
  // on /preview nothing folds (ARPIT, 2026-12-19): the card stays open and its title is just a title
  const preview = useInPreview();
  const [shut, setOpen] = useState(false);
  const open = preview || shut;
  const look = tone === "espresso" ? "bg-espresso text-ivory" : tone === "sage" ? "bg-sage text-ivory" : "bg-ivory text-ink";
  const sub = tone === "ink" ? "text-ink2" : "text-ivory/85";
  return (
    <article aria-labelledby={`${id}-title`} className={`flex flex-col border-2 border-ink bg-canvas ${className}`}>
      <h2 id={`${id}-title`} className={`m-0 ${look} ${open ? "border-b-2 border-ink" : ""}`}>
        {preview ? (
          <div className="flex w-full items-start gap-3 px-5 py-3 text-left md:px-6">
          <span className="font-display text-[1.4rem] leading-none font-bold" aria-hidden="true">
            {n}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[1.25rem] leading-none font-bold tracking-[-0.02em]">{title}</span>
            <span className={`mt-1.5 block font-sans text-[0.82rem] leading-snug font-normal ${sub}`}>{line}</span>
          </span>
          {!preview && (
            <span className={`mt-0.5 shrink-0 text-lg leading-none transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden="true">
              ⌄
            </span>
          )}
        </div>
        ) : (
          <button type="button" aria-expanded={open} aria-controls={`${id}-body`} onClick={() => setOpen((o) => !o)} className="flex w-full cursor-pointer items-start gap-3 px-5 py-3 text-left md:px-6">
          <span className="font-display text-[1.4rem] leading-none font-bold" aria-hidden="true">
            {n}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[1.25rem] leading-none font-bold tracking-[-0.02em]">{title}</span>
            <span className={`mt-1.5 block font-sans text-[0.82rem] leading-snug font-normal ${sub}`}>{line}</span>
          </span>
          {!preview && (
            <span className={`mt-0.5 shrink-0 text-lg leading-none transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden="true">
              ⌄
            </span>
          )}
        </button>
        )}
      </h2>
      <div id={`${id}-body`} data-card={id} hidden={!open} className="flex flex-1 flex-col">
        {children}
      </div>
    </article>
  );
}

/** your Manali dates, who you are and whether you approve who joins (ARPIT's journey, 2026-12-09) */
function YourTrip() {
  const me = useDemo((st) => st.me);
  const tidy = useDaily(); // /preview/daily drops filler lines (ARPIT, 2026-12-20)
  const facts = useTripFacts();
  const where = facts.where;
  const filled = useStep(9);
  return (
    <div className="grid gap-6 p-5 md:grid-cols-3 md:gap-8 md:p-6">
      {filled && <TripSoFar />}
      <fieldset>
        <legend className="text-sm font-semibold">{where ? `When are you in ${where}?` : "When are you travelling?"}</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <label className="min-w-0 text-sm">
            <span className="block text-muted">Arriving</span>
            <input id="trip-from" type="date" className="field mt-1" value={me.dateFrom} onChange={(e) => actions.updateMe({ dateFrom: e.target.value })} />
          </label>
          <label className="min-w-0 text-sm">
            <span className="block text-muted">Leaving</span>
            <input type="date" className="field mt-1" value={me.dateTo} min={me.dateFrom || undefined} onChange={(e) => actions.updateMe({ dateTo: e.target.value })} />
          </label>
        </div>
        {!tidy && <p className="mt-2 text-sm text-ink2">We show you the Vibers here on the same days.</p>}
      </fieldset>
      <WhoJoins />
      <div className="flex flex-col justify-end gap-2">
        <button type="button" className="btn w-full" onClick={() => window.dispatchEvent(new CustomEvent(OPEN_TAB, { detail: "vibers-like-you" }))}>
          {filled && !facts.hasDates ? `See who's into ${where || "the club"}` : <>See who&apos;s here on my dates</>} <span className="arrow" aria-hidden="true">→</span>
        </button>
        <button type="button" className="btn-ghost w-full" onClick={() => window.dispatchEvent(new CustomEvent(OPEN_TAB, { detail: "plans" }))}>
          Post or join a plan
        </button>
      </div>
    </div>
  );
}
