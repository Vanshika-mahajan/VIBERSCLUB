"use client";

import type { HomeTabId } from "@/features/home/tabs/sections";
import s from "./reward.module.css";
import { Vibey } from "./Vibey";

/**
 * The reward for scrolling all the way (ARPIT, 2026-12-10, after sentry.io's "You made it to the footer!"):
 * a giant VIBERS CLUB standing on the footer, a tilted card over it with one last plan, and Vibey
 * climbing up over the card's edge as it comes into view.
 */
export function Reward({ onOpen }: { onOpen: (id: HomeTabId) => void }) {
  return (
    <section className={`vc-bleed ${s.reward}`} aria-labelledby="reward-title">
      <p className={s.giant} aria-hidden="true">
        VIBERS CLUB
      </p>
      <div className={s.card}>
        <div className={s.perch}>
          <Vibey scene="host" size={120} />
        </div>
        <h2 id="reward-title" className={s.title}>
          You scrolled all the way. Your reward: one last plan.
        </h2>
        <div className={s.actions}>
          <button type="button" className="btn btn-sm" onClick={() => onOpen("plans")}>
            Make a plan <span className="arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" className={`btn-ghost btn-sm ${s.ghost}`} onClick={() => onOpen("vibers-like-you")}>
            Find your Vibers
          </button>
        </div>
      </div>
    </section>
  );
}
