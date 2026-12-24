"use client";

import { useEffect, useSyncExternalStore } from "react";
import { openPost } from "@/components/PostButton";
import s from "@/features/club/club.module.css";
import { Opening } from "@/features/home/Opening";
import { HomeTabs } from "@/features/home/tabs/HomeTabs";

/**
 * Club now, the preview Home (ARPIT, 2026-12-19): no new parts, the ones we have moved into one page.
 * First visit: the boy and girl opening, then the chapters. Like an app (ARPIT, 2026-12-19): the top
 * line and the row of chapters stay put, one chapter is open at a time and only it scrolls, with all
 * its parts open (nothing folds). Later visits start at the chapters.
 */
export function ClubNow() {
  const welcome = useWelcome();
  // once a first-time visitor has scrolled through the opening to the chapters, it does not play again
  useEffect(() => {
    if (!welcome) return;
    const first = document.querySelector("[data-tabs-area]");
    if (!first) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && e.boundingClientRect.top < innerHeight * 0.5) localStorage.setItem(WELCOMED, "1");
      },
      { threshold: [0, 0.1, 0.2, 0.4, 0.6, 0.8, 1] },
    );
    io.observe(first);
    return () => io.disconnect();
  }, [welcome]);
  return (
    <div className={s.club}>
      {welcome && <Opening line="Scroll to meet your vibe" />}
      {/* mounted again once the opening shows, so the lock measures from where the chapters really are */}
      <HomeTabs
        key={welcome ? "after-opening" : "first"}
        lockPhones
        post={
          <>
          <button type="button" className={s.ignite} onClick={openPost}>
            <span>
              <span className={s.igniteTitle}>Ignite the vibe</span>
              <span className={`${s.muted} ${s.small}`}>Post a thread or a photo. Its keywords find your people.</span>
            </span>
            <span className={s.igniteGo} aria-hidden="true">
              Post <span className="arrow">→</span>
            </span>
          </button>
          <p className="mt-4 text-center text-sm">
            <a href="/preview?welcome" className="link inline-flex min-h-11 items-center">
              Watch the opening again
            </a>
          </p>
          </>
        }
      />
    </div>
  );
}

const WELCOMED = "vc:welcomed";
const noSub = () => () => {};
function useWelcome(): boolean {
  return useSyncExternalStore(
    noSub,
    () => !localStorage.getItem(WELCOMED) || location.search.includes("welcome"),
    () => false,
  );
}
