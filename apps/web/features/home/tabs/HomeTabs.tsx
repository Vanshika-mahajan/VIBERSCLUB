"use client";

import { useDaily } from "@/features/daily/daily";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { HealthStatus } from "@/components/HealthStatus";
import { HomeSections, type HomePart } from "@/features/home/HomeSections";
import { HomeMore, type MorePart } from "@/features/home/HomeMore";
import { homeTabs, isHomeTab, OPEN_TAB, TAB_CHANGED, tabFor, type HomeTabId } from "./sections";
import t from "./tabs.module.css";
import { chapterVoice, usePolish } from "@/features/polish/polish";
import { PolishFooter } from "@/features/polish/PolishFooter";
import { SectionHead } from "@/features/polish/SectionHead";
import { LivePill } from "@/features/live/LiveClub";
import { usePhone } from "@/features/phone/phone";

const TOP = 68; // the height of the top line (wordmark, + Post, your initial)
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Data Saver on, or a 2G/3G-class connection (Chrome on Android reports it; Safari says nothing) */
const saveData = () => {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(c?.saveData) || /2g|3g/.test(c?.effectiveType ?? "");
};
const phoneWidth = () => matchMedia("(max-width: 767px)").matches;
/** the phone cut of a clip or its still: your-vibe.mp4 becomes your-vibe-phone.mp4 */
const phoneCut = (src: string) => src.replace(/\.(mp4|webp)$/, "-phone.$1");

/**
 * Home after the opening: the opening scrolls down to Your vibe, and there the page stops being one
 * long issue. A row of tabs, one per chapter, sticks under the top line and shows one chapter at a
 * time; each chapter after Your vibe opens on one of ARPIT's clips, and ends with tiles leading to
 * the others. The open tab is kept in the address (#events), so old links into Home still land.
 * Once the tabs are in view the docked contents step aside, as the tabs take their place.
 */
export function HomeTabs({ post, lockPhones = false }: { post?: ReactNode; lockPhones?: boolean }) {
  const [active, setActive] = useState<HomeTabId>("your-vibe");
  const area = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  // once the row of tabs reaches the top line, Home locks to it like an app: the page stops
  // scrolling and only the open chapter scrolls, under the tabs (ARPIT, 2026-12-07)
  const [locked, setLocked] = useState(false);
  // after the wordmark unlocks, the page doesn't lock again until the tabs have left the top
  const away = useRef(false);
  // /preview locks on phones too (ARPIT, 2026-12-19: "why is everything scrollable, nothing locked")
  const phonesToo = useRef(lockPhones);
  useEffect(() => {
    phonesToo.current = lockPhones;
  }, [lockPhones]);

  // bring the row of tabs to the top of the screen, under the top line
  const toTabs = useCallback((smooth = true) => {
    const el = area.current;
    if (!el) return;
    const y = el.getBoundingClientRect().top + scrollY - TOP;
    if (Math.abs(scrollY - y) < 2) return;
    scrollTo({ top: y, behavior: smooth && !reduced() ? "smooth" : "auto" });
  }, []);

  const open = useCallback(
    (id: HomeTabId, scroll = true) => {
      setActive(id);
      history.replaceState(null, "", `#${id}`);
      dispatchEvent(new Event(TAB_CHANGED));
      scroller.current?.scrollTo({ top: 0 });
      if (scroll) toTabs();
    },
    [toTabs],
  );

  // a link with a chapter in the address (/home#events), and the contents asking for a chapter
  useEffect(() => {
    const fromHash = () => {
      const id = tabFor(location.hash.slice(1));
      if (isHomeTab(id)) {
        setActive(id);
        if (id !== "your-vibe") requestAnimationFrame(() => toTabs(false));
      }
    };
    fromHash();
    const onOpen = (e: Event) => {
      const id = tabFor((e as CustomEvent<string>).detail);
      if (isHomeTab(id)) open(id);
    };
    addEventListener("hashchange", fromHash);
    addEventListener(OPEN_TAB, onOpen);
    return () => {
      removeEventListener("hashchange", fromHash);
      removeEventListener(OPEN_TAB, onOpen);
    };
  }, [open, toTabs]);

  // the docked contents step aside once the tabs are in view (they list the same chapters), and the
  // top line turns to paper once the row of tabs reaches it
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const check = () => {
      raf = 0;
      const top = area.current?.getBoundingClientRect().top ?? Infinity;
      // "stuck": the row is up under the top line, which then takes the paper too
      root.dataset.homeTabs = top <= TOP + 1 ? "stuck" : top < innerHeight * 0.55 ? "on" : "off";
      // the row has reached the top line: settle the page exactly on it and lock
      if (top > innerHeight * 0.5) away.current = false;
      // phones keep normal page scrolling (2026-12-19): a page that stops while a box inside it
      // scrolls keeps the address bar from hiding and feels stuck; the tabs simply stick
      if (top <= TOP + 1 && !away.current && root.dataset.homeLock !== "on" && (phonesToo.current || !phoneWidth())) {
        const el = area.current;
        if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - TOP, behavior: "auto" });
        root.dataset.homeLock = "on";
        setLocked(true);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      delete root.dataset.homeTabs;
      delete root.dataset.homeLock;
      setLocked(false);
    };
  }, []);

  // the wordmark unlocks Home and glides back up to the opening
  useEffect(() => {
    if (!locked) return;
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.(".vc-word")) return;
      e.preventDefault();
      away.current = true;
      delete document.documentElement.dataset.homeLock;
      setLocked(false);
      history.replaceState(null, "", location.pathname);
      const from = scrollY;
      scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
      // where the browser declines a smooth scroll, jump instead
      setTimeout(() => {
        if (scrollY === from) scrollTo({ top: 0 });
      }, 120);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [locked]);

  // the open tab stays in view in the row (on a phone the row scrolls sideways)
  useEffect(() => {
    const row = bar.current;
    const tab = row?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (!row || !tab) return;
    const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    row.scrollTo({ left, behavior: reduced() ? "auto" : "smooth" });
  }, [active]);

  // arrow keys move along the row, as in any set of tabs
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = homeTabs.findIndex((x) => x.id === active);
    const to =
      e.key === "ArrowRight" ? (i + 1) % homeTabs.length
      : e.key === "ArrowLeft" ? (i - 1 + homeTabs.length) % homeTabs.length
      : e.key === "Home" ? 0
      : e.key === "End" ? homeTabs.length - 1
      : -1;
    if (to < 0) return;
    e.preventDefault();
    open(homeTabs[to].id, false);
    bar.current?.querySelector<HTMLElement>(`[data-tab="${homeTabs[to].id}"]`)?.focus();
  };

  const opener = (id: HomePart | MorePart) => <TabOpener id={id} />;
  const polish = usePolish();
  // the phone preview: tiles get photos of their own instead of the chapter clips seen everywhere (ARPIT, 2026-12-20)
  const phoneTiles = usePhone();
  const more = homeTabs.filter((x) => x.id !== active);

  return (
    <div ref={area} className={`vc-bleed ${t.area}`} data-tabs-area="" data-locked={locked ? "" : undefined} data-app={lockPhones ? "" : undefined}>
      <div ref={bar} className={t.bar} role="tablist" aria-label="Chapters of Home" onKeyDown={onKey}>
        {homeTabs.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            id={`tab-${x.id}`}
            data-tab={x.id}
            aria-selected={x.id === active}
            aria-controls="home-tab-panel"
            tabIndex={x.id === active ? 0 : -1}
            className={t.tab}
            onClick={() => open(x.id)}
          >
            <i className={t.tabN} aria-hidden="true">
              {x.n}
            </i>
            {x.label}
          </button>
        ))}
      </div>

      {/* /preview only: the floating Live pill (2026-12-19) */}
      <LivePill hidden={active === "plans"} />
      <div ref={scroller} className={t.scroller}>
        <div key={active} id="home-tab-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className={t.panel}>
          {active === "plans" || active === "vibers-like-you" || active === "events" || active === "explore" || active === "safe" ? (
            <HomeMore only={active} opener={opener} />
          ) : (
            <HomeSections only={active} post={post} opener={opener} />
          )}

          <nav aria-label="More in the club" className={t.more}>
            <p className="kicker">More in the club</p>
            <ul className={t.tiles}>
              {more.map((x) => (
                <li key={x.id}>
                  <a
                    href={`#${x.id}`}
                    className={t.tile}
                    onClick={(e) => {
                      e.preventDefault();
                      open(x.id);
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- a small still of the chapter's clip */}
                    <img src={phoneTiles ? `/phone/photos/tile-${x.id}.webp` : x.poster} alt="" className={t.tileImg} loading="lazy" />
                    <span className={t.tileText}>
                      <i aria-hidden="true">{x.n}</i>
                      <b>{x.label}</b>
                      <span className="arrow" aria-hidden="true">
                        →
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {polish ? (
            <PolishFooter onOpen={(id) => open(id)} />
          ) : (
          <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-ink pt-4 text-sm text-muted">
            <span>
              Design preview: everyone here is a fictional sample Viber.{" "}
              <a href="/intro" className="link">
                Watch the intro
              </a>
            </span>
            <span className="flex items-center gap-2">
              <HealthStatus label={<span className="kicker">System status</span>} />
            </span>
          </footer>
          )}
      </div>
      </div>
    </div>
  );
}

/** a chapter's opener: its clip looping edge to edge, the title over it and its numeral */
function TabOpener({ id }: { id: HomeTabId }) {
  const tidy = useDaily(); // /preview/daily drops filler lines (ARPIT, 2026-12-20)
  const tab = homeTabs.find((x) => x.id === id)!;
  const video = useRef<HTMLVideoElement>(null);
  const voice = usePolish() ? chapterVoice[id] : undefined;
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const phone = phoneWidth();
    if (phone) v.poster = phoneCut(tab.poster);
    // reduced motion, Data Saver or a slow connection keep the still
    if (reduced() || saveData()) return;
    // the clip is fetched only once its chapter comes near the screen (the opening used to pull
    // Your vibe's 9 MB clip before anyone scrolled), and phones get a square 720p cut of 0.5-2 MB;
    // it plays only while on screen, so a clip scrolled away costs nothing
    let loaded = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!loaded) {
            loaded = true;
            v.preload = "auto";
            v.src = phone ? phoneCut(tab.video) : tab.video;
          }
          v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [tab.poster, tab.video]);
  const opener = (
    <div className={t.opener} data-tone="dark">
      <video ref={video} className={t.video} poster={tab.poster} muted loop playsInline preload="none" aria-hidden="true" />
      <span className={t.shade} aria-hidden="true" />
      <span className={t.n} aria-hidden="true">
        {tab.n}
      </span>
      {voice ? (
        // the /preview polish: Vibers Connect's hero, a tiny eyebrow over a huge title and a tagline
        <div className={t.voice}>
          <p className={t.eyebrow}>{voice.eyebrow}</p>
          <h2 className={t.voiceTitle}>{tab.label}</h2>
          <p className={t.tagline}>{voice.tagline}</p>
          <span className={t.scrollCue} aria-hidden="true">
            Scroll
          </span>
        </div>
      ) : (
        <h2 className={t.title}>{tab.label}</h2>
      )}
    </div>
  );
  if (!voice) return opener;
  return (
    <>
      {opener}
      <SectionHead eyebrow={tidy ? undefined : `Vibers Club · ${tab.n}`} lead={voice.lead} soft={voice.soft} sub={tidy ? undefined : voice.sub} as="h3" />
    </>
  );
}

/**
 * Club now, on /preview (ARPIT, 2026-12-19: "relocate the old components in a new way"): the same
 * chapters as the tabs, each with its clip opener and all its parts, one after another on one page.
 * The row of chapters stays along the top but jumps to a chapter instead of hiding the others, and
 * marks the one in view.
 */
export function HomeChapters({ post }: { post?: ReactNode }) {
  const [inView, setInView] = useState<HomeTabId>(homeTabs[0].id);
  const bar = useRef<HTMLElement>(null);
  const area = useRef<HTMLDivElement>(null);
  // the top line turns to paper once the row of chapters reaches it, as on Home
  useEffect(() => {
    const root = document.documentElement;
    const tick = () => {
      const a = area.current;
      if (a) root.dataset.homeTabs = a.getBoundingClientRect().top <= 70 ? "stuck" : "on";
    };
    tick();
    addEventListener("scroll", tick, { passive: true });
    return () => {
      removeEventListener("scroll", tick);
      delete root.dataset.homeTabs;
    };
  }, []);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setInView(hit.target.id.slice(8) as HomeTabId);
      },
      { rootMargin: "-25% 0px -70% 0px" },
    );
    homeTabs.forEach((x) => {
      const el = document.getElementById(`chapter-${x.id}`);
      if (el) io.observe(el);
    });
    // the bar of five and old #links ask for a chapter by name
    const go = (e: Event) => jump(tabFor(String((e as CustomEvent).detail)));
    addEventListener(OPEN_TAB, go);
    const fromHash = tabFor(location.hash.slice(1));
    if (isHomeTab(fromHash)) requestAnimationFrame(() => jump(fromHash, false));
    return () => {
      io.disconnect();
      removeEventListener(OPEN_TAB, go);
    };
  }, []);
  // keep the chapter in view visible in the row
  useEffect(() => {
    const b = bar.current;
    const on = b?.querySelector<HTMLElement>(`[data-tab="${inView}"]`);
    if (b && on && b.scrollWidth > b.clientWidth) b.scrollTo({ left: on.offsetLeft - 16, behavior: "smooth" });
  }, [inView]);

  const opener = (id: HomePart | MorePart) => <TabOpener id={id} />;
  return (
    <div ref={area} className={`vc-bleed ${t.area}`}>
      <nav ref={bar} className={t.bar} aria-label="Chapters of the club">
        {homeTabs.map((x) => (
          <a
            key={x.id}
            href={`#${x.id}`}
            data-tab={x.id}
            aria-current={x.id === inView ? "location" : undefined}
            className={t.tab}
            onClick={(e) => {
              e.preventDefault();
              jump(x.id);
            }}
          >
            <i className={t.tabN} aria-hidden="true">
              {x.n}
            </i>
            {x.label}
          </a>
        ))}
      </nav>
      {homeTabs.map((x) => (
        <section key={x.id} id={`chapter-${x.id}`} aria-label={x.label} className={`${t.panel} ${t.chapter}`} style={STICK}>
          {x.id === "plans" || x.id === "vibers-like-you" || x.id === "events" || x.id === "explore" || x.id === "safe" ? (
            <HomeMore only={x.id} opener={opener} />
          ) : (
            <HomeSections only={x.id} post={post} opener={opener} />
          )}
        </section>
      ))}
      <PolishFooter onOpen={(id) => jump(id)} />
    </div>
  );
}

// parts' sticky rows ride under the top line and the row of chapters
const STICK = { ["--home-stick" as string]: "calc(68px + 49px + env(safe-area-inset-top))" };

function jump(id: string, smooth = true) {
  const el = document.getElementById(`chapter-${id}`);
  if (!el) return;
  const top = () => el.getBoundingClientRect().top + scrollY - 68 - 49;
  // a jump is instant (the chapters above grow as their pictures load, which throws a long smooth
  // scroll off its mark), then corrected once those pictures have settled
  scrollTo({ top: top(), behavior: "auto" });
  setTimeout(() => scrollTo({ top: top(), behavior: smooth && !reduced() ? "smooth" : "auto" }), 350);
  history.replaceState(null, "", `#${id}`);
  dispatchEvent(new Event(TAB_CHANGED));
}
