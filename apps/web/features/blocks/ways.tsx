"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { FoldPart } from "@/components/FoldParts";
import { Sheet } from "@/features/plans/Sheet";
import w from "./ways.module.css";
import type { Way } from "./wayList";

/**
 * Experiment (ARPIT, 2026-12-22: "turn blocks in a chapter to chapters for an easy navigation", discuss
 * and demo different ways first). /preview/blocks/<way> shows the phone club with a chapter's blocks
 * (FoldParts parts) handled one of these ways. ARPIT picked A (2026-12-22): the phone bottom-bar Home
 * uses "row"; wide screens keep the one page with the jump row.
 */
export { WAYS, type Way } from "./wayList";

export const PartsWay = createContext<Way | null>(null);
export const usePartsWay = () => useContext(PartsWay);

const top = () => scrollTo({ top: 0, behavior: "smooth" });

export function WayParts({ way, parts, label }: { way: Exclude<Way, "jump">; parts: FoldPart[]; label: string }) {
  if (way === "swipe") return <Swipe parts={parts} label={label} />;
  return <OneAtATime parts={parts} label={label} menu={way === "menu"} />;
}

/** A second row of tabs, or a menu: one block shows, the rest are a tap away */
function OneAtATime({ parts, label, menu }: { parts: FoldPart[]; label: string; menu: boolean }) {
  const [open, setOpen] = useState(parts[0].id);
  const [listing, setListing] = useState(false);
  const i = Math.max(0, parts.findIndex((p) => p.id === open));
  const part = parts[i];
  const prev = parts[i - 1];
  const next = parts[i + 1];
  const go = (id: string) => {
    setOpen(id);
    setListing(false);
    top();
  };
  // pages stay mounted: the list closes when the chapter is left
  useEffect(() => () => setListing(false), []);
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    row.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [open]);

  return (
    <div>
      {menu ? (
        <div className={w.stick}>
          <button type="button" className={w.menuBtn} aria-haspopup="dialog" onClick={() => setListing(true)}>
            <span className={w.menuName}>{part.title}</span>
            <span className={w.menuCount}>
              {i + 1} of {parts.length}
            </span>
            <span aria-hidden="true" className={w.caret}>
              ⌄
            </span>
          </button>
        </div>
      ) : (
        <div ref={row} className={`${w.stick} ${w.row}`} role="tablist" aria-label={label}>
          {parts.map((p) => (
            <button key={p.id} type="button" role="tab" aria-selected={p.id === open} className={w.sub} onClick={() => go(p.id)}>
              {p.title}
            </button>
          ))}
        </div>
      )}
      <section aria-label={part.title} className={w.part} key={part.id}>
        {part.node}
      </section>
      <div className={w.steps}>
        {menu && prev ? (
          <button type="button" className={w.step} onClick={() => go(prev.id)}>
            <small>Back</small>
            {prev.title}
          </button>
        ) : (
          <span />
        )}
        {next && (
          <button type="button" className={`${w.step} ${w.next}`} onClick={() => go(next.id)}>
            <small>Next up</small>
            {next.title} →
          </button>
        )}
      </div>
      {listing && (
        <Sheet label={label} onClose={() => setListing(false)}>
          <p className="kicker mb-3">{label}</p>
          <ol className={w.list}>
            {parts.map((p, n) => (
              <li key={p.id}>
                <button type="button" aria-current={p.id === open ? "true" : undefined} onClick={() => go(p.id)}>
                  <span className={w.num}>{n + 1}</span>
                  <span>
                    <b>{p.title}</b>
                    <small>{p.line}</small>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </Sheet>
      )}
    </div>
  );
}

/** Blocks side by side like pages: swipe sideways, or tap a name */
function Swipe({ parts, label }: { parts: FoldPart[]; label: string }) {
  const [at, setAt] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  // the page in view decides the lit name and dot
  const onScroll = () => {
    const t = track.current;
    if (!t) return;
    const n = Math.round(t.scrollLeft / t.clientWidth);
    if (n !== at) {
      setAt(n);
      // the new page starts at its own top
      const r = t.getBoundingClientRect().top;
      if (r < 0) scrollBy({ top: r - 130 });
    }
  };
  const to = (n: number) => {
    const t = track.current;
    if (t) t.scrollTo({ left: n * t.clientWidth, behavior: "smooth" });
  };
  useEffect(() => {
    row.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [at]);
  return (
    <div>
      <div className={w.stick}>
        <div ref={row} className={w.row} role="tablist" aria-label={label}>
          {parts.map((p, n) => (
            <button key={p.id} type="button" role="tab" aria-selected={n === at} className={w.sub} onClick={() => to(n)}>
              {p.title}
            </button>
          ))}
        </div>
        <div className={w.dots} aria-hidden="true">
          {parts.map((p, n) => (
            <i key={p.id} className={n === at ? w.on : undefined} />
          ))}
        </div>
      </div>
      <div ref={track} className={w.track} onScroll={onScroll}>
        {parts.map((p, n) => (
          // only the page in view is tall, so the page under it doesn't run on past a short block
          <section key={p.id} aria-label={p.title} className={`${w.page} ${n === at ? "" : w.away}`} inert={n !== at}>
            {p.node}
          </section>
        ))}
      </div>
    </div>
  );
}
