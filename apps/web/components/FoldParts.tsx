"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Perched } from "@/features/polish/Vibey";
import { useInPreview } from "@/features/polish/polish";
import type { HomeTabId } from "@/features/home/tabs/sections";

export type FoldPart = { id: string; title: string; line: string; node: ReactNode };

/**
 * A chapter's parts, folded shut at first, like Explore (ARPIT, 2026-12-09: "just like explore, in other
 * tabs also collapse all headings but keep them accessible while scrolling"). Opening one keeps the other
 * titles beside it (a column on wide screens, a row on phones) that rides along while you scroll.
 */
export function FoldParts(props: { parts: FoldPart[]; label: string; inline?: boolean; perch?: HomeTabId; perchSide?: "left" | "right"; defaultOpen?: string }) {
  // on /preview, Vibey stands on the top rule of the chapter's parts
  if (props.perch)
    return (
      <Perched tab={props.perch} side={props.perchSide}>
        <Folds {...props} />
      </Perched>
    );
  return <Folds {...props} />;
}

function Folds(props: { parts: FoldPart[]; label: string; inline?: boolean; defaultOpen?: string }) {
  // on /preview nothing folds (ARPIT, 2026-12-19: "i dont want collapsable tabs but still want something user friendly")
  const preview = useInPreview();
  return preview ? <OpenParts {...props} /> : <Folded {...props} />;
}

/**
 * Every part open, side by side in lanes (ARPIT, 2026-12-20: "everything on the screen yet not
 * collapsible", chapters locked). Wide screens see the lanes next to each other; a phone swipes
 * sideways from lane to lane. The row of part names marks the lane in view and slides to a lane.
 */
function OpenParts({ parts, label, inline = false }: { parts: FoldPart[]; label: string; inline?: boolean }) {
  // ids carry the group's name: two groups have a part "mine"
  const pre = `part-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-`;
  const [inView, setInView] = useState(parts[0]?.id);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = track.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((x, y) => y.intersectionRatio - x.intersectionRatio)[0];
        if (hit) setInView(hit.target.id.slice(pre.length));
      },
      { root, threshold: [0.5, 0.75, 1] },
    );
    root.querySelectorAll<HTMLElement>(":scope > section").forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [parts, pre]);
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
                const lane = document.getElementById(pre + p.id);
                const t = track.current;
                if (lane && t) t.scrollTo({ left: lane.offsetLeft - t.offsetLeft, behavior: "smooth" });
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
      <div
        ref={track}
        className={`vc-lanes ${many ? "" : "vc-lanes--one"}`}
        style={{ "--lanes": parts.length } as CSSProperties}
      >
        {parts.map((p) => (
          <section key={p.id} id={pre + p.id} aria-labelledby={`${pre}${p.id}-h`} className="vc-lane pt-4">
            <h3 id={`${pre}${p.id}-h`} className="m-0 font-display text-[1.4rem] leading-tight font-bold tracking-[-0.02em] md:text-[1.6rem]">
              {p.title}
            </h3>
            <p className="mt-1 mb-4 text-[0.9rem] text-ink2">{p.line}</p>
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
