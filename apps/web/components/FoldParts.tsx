"use client";

import { useBlock } from "@/features/bar/block";
import { usePartsWay, WayParts } from "@/features/blocks/ways";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Perched } from "@/features/polish/Vibey";
import { useInPreview } from "@/features/polish/polish";
import type { HomeTabId } from "@/features/home/tabs/sections";
import { useDaily } from "@/features/daily/daily";
import f from "./feedParts.module.css";

export type FoldPart = { id: string; title: string; line: string; node: ReactNode };

/**
 * A chapter's parts, folded shut at first, like Explore (ARPIT, 2026-12-09: "just like explore, in other
 * tabs also collapse all headings but keep them accessible while scrolling"). Opening one keeps the other
 * titles beside it (a column on wide screens, a row on phones) that rides along while you scroll.
 */
export function FoldParts(props: { parts: FoldPart[]; label: string; inline?: boolean; perch?: HomeTabId; perchSide?: "left" | "right"; defaultOpen?: string; stickHead?: boolean }) {
  // on /preview, Vibey stands on the top rule of the chapter's parts
  if (props.perch)
    return (
      <Perched tab={props.perch} side={props.perchSide}>
        <Folds {...props} />
      </Perched>
    );
  return <Folds {...props} />;
}

function Folds(all: { parts: FoldPart[]; label: string; inline?: boolean; defaultOpen?: string; stickHead?: boolean }) {
  // the bottom-bar demo asks for one part at a time
  const want = useBlock();
  const props = want && all.parts.some((p) => want.includes(p.id)) ? { ...all, parts: all.parts.filter((p) => want.includes(p.id)) } : all;
  // on /preview nothing folds (ARPIT, 2026-12-19: "i dont want collapsable tabs but still want something user friendly")
  const preview = useInPreview();
  const feed = useDaily();
  // /preview/blocks only: try other ways of moving between the blocks (2026-12-22)
  const way = usePartsWay();
  if (way && way !== "jump" && props.parts.length > 1) {
    // the block with the real things (plans, places, people) comes first, as on Home
    const lead = props.defaultOpen ?? props.parts[0].id;
    const ordered = [...props.parts.filter((p) => p.id === lead), ...props.parts.filter((p) => p.id !== lead)];
    return <WayParts way={way} parts={ordered} label={props.label} />;
  }
  return preview ? <OpenParts {...props} feed={feed} /> : <Folded {...props} />;
}

/**
 * Every part open (ARPIT, 2026-12-20: "everything on the screen yet not collapsible", chapters locked).
 * The parts stack full width, one under another; the side-by-side lanes were too narrow on a laptop
 * (2026-12-20). The sticky row of part names marks the part in view and jumps to a part.
 */
function OpenParts({ parts: given, label, inline = false, feed = false, defaultOpen, stickHead = false }: { parts: FoldPart[]; label: string; inline?: boolean; feed?: boolean; defaultOpen?: string; stickHead?: boolean }) {
  // in the feed, the part with the real things comes first
  const leadId = defaultOpen ?? given[0]?.id;
  const parts = feed ? [...given.filter((p) => p.id === leadId), ...given.filter((p) => p.id !== leadId)] : given;
  // ids carry the group's name: two groups have a part "mine"
  const pre = `part-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-`;
  const [inView, setInView] = useState(parts[0]?.id);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = track.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting)[0];
        if (hit) setInView(hit.target.id.slice(pre.length));
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    root.querySelectorAll<HTMLElement>(":scope > section").forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [parts, pre]);
  // in the feed the part's name sits above its rail, so the part's own same-named heading is kept for
  // screen readers only
  useEffect(() => {
    if (!feed || !track.current) return;
    track.current.querySelectorAll<HTMLElement>(":scope > section").forEach((sec) => {
      const name = sec.getAttribute("aria-label");
      const own = [...sec.querySelectorAll<HTMLElement>("h2, h3")].find((h) => !h.closest("header") && h.textContent?.trim() === name);
      own?.classList.add("sr-only");
    });
  }, [feed, parts]);
  const many = parts.length > 1;
  return (
    <div>
      {many && (
        <nav
          aria-label={label}
          className={`sticky z-20 -mx-1 flex gap-2 overflow-x-auto bg-canvas px-1 py-2 ${inline ? "top-[var(--home-stick,0px)]" : "top-[68px] md:top-[88px]"}`}
        >
          {parts.map((p) => (
            <a
              key={p.id}
              href={`#${pre}${p.id}`}
              aria-current={inView === p.id ? "location" : undefined}
              onClick={(e) => {
                e.preventDefault();
                setInView(p.id);
                document.getElementById(pre + p.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={`inline-flex min-h-11 shrink-0 items-center rounded-full border-2 border-ink px-4 font-display text-[0.95rem] font-bold no-underline transition-colors ${
                inView === p.id ? "bg-espresso text-ivory" : "text-ink hover:bg-ink/5"
              }`}
            >
              {p.title}
            </a>
          ))}
        </nav>
      )}
      {/* /preview/daily: the App feed layout ARPIT picked (2026-12-20, "feed works"): each part is a rail
          you swipe sideways, under its name and one-liner; the part with the real things leads, its
          first card big like a feed's hero */}
      <div ref={track} className={feed ? f.feed : undefined}>
        {parts.map((p) => (
          <section
            key={p.id}
            id={pre + p.id}
            aria-label={p.title}
            className={feed ? `${f.part} ${p.id === leadId ? f.lead : ""}` : "scroll-mt-40 pt-6"}
          >
            {feed && (
              // stickHead: the part's name stays at the top while its list scrolls (phone preview, ARPIT 2026-12-20)
              <header className={stickHead ? `${f.head} ${f.stuck}` : f.head}>
                <h3>{p.title}</h3>
                <p>{p.line}</p>
              </header>
            )}
            {p.node}
          </section>
        ))}
      </div>
    </div>
  );
}

function Folded({ parts, label, inline = false, defaultOpen }: { parts: FoldPart[]; label: string; inline?: boolean; defaultOpen?: string }) {
  // the part that shows real things (plans, events, people) starts open, so a phone sees them
  // without a hunt (2026-12-19); the rest stay folded beside it
  const [open, setOpen] = useState<string | null>(defaultOpen ?? null);
  const toggle = (id: string) => setOpen((o) => (o === id ? null : id));
  const row = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = row.current;
    const on = ul?.querySelector<HTMLElement>('[aria-expanded="true"]');
    if (!ul || !on || ul.scrollWidth <= ul.clientWidth) return;
    ul.scrollTo({ left: on.closest("li")!.offsetLeft - 8, behavior: "smooth" });
  }, [open]);

  const part = parts.find((p) => p.id === open);
  if (!part)
    return (
      <ul className="m-0 list-none border-b-2 border-ink p-0">
        {parts.map((p) => (
          <li key={p.id} className="border-t-2 border-ink">
            <PartButton part={p} open={false} onClick={() => toggle(p.id)} />
          </li>
        ))}
      </ul>
    );

  return (
    <div className="grid gap-6 md:grid-cols-[230px_minmax(0,1fr)] md:gap-10">
      <ul
        ref={row}
        className={`sticky z-20 [transform:translateZ(0)] -mx-1 m-0 flex list-none gap-2 overflow-x-auto bg-canvas px-1 py-2 md:mx-0 md:flex-col md:self-start md:overflow-visible md:bg-transparent md:px-0 md:py-0 ${
          inline ? "top-[var(--home-stick,0px)]" : "top-[68px] md:top-[88px]"
        }`}
        aria-label={label}
      >
        {parts.map((p) => (
          <li key={p.id} className="shrink-0 md:shrink">
            <PartButton part={p} open={p.id === open} compact onClick={() => toggle(p.id)} />
          </li>
        ))}
      </ul>
      <div id={`fold-${part.id}`} className="min-w-0">
        {part.node}
      </div>
    </div>
  );
}

function PartButton({ part, open, compact = false, onClick }: { part: FoldPart; open: boolean; compact?: boolean; onClick: () => void }) {
  const look = open ? "bg-espresso text-ivory" : "text-ink hover:bg-ink/5";
  return (
    <h3 className="m-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? `fold-${part.id}` : undefined}
        onClick={onClick}
        className={`flex w-full cursor-pointer items-start gap-3 text-left transition-colors ${look} ${compact ? "border-2 border-ink px-3 py-2" : "px-1 py-4 md:px-2"}`}
      >
        <span className="min-w-0 flex-1">
          <span className={`block font-display leading-tight font-bold tracking-[-0.02em] ${compact ? "text-[1rem]" : "text-[1.4rem] md:text-[1.7rem]"}`}>{part.title}</span>
          <span className={`mt-1 block text-[0.82rem] leading-snug ${open ? "text-ivory/85" : "text-ink2"} ${compact ? "hidden md:block" : ""}`}>{part.line}</span>
        </span>
        <span className={`shrink-0 text-lg leading-none transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden="true">
          ⌄
        </span>
      </button>
    </h3>
  );
}
