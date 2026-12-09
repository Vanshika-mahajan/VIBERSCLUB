"use client";

import { useState, type ReactNode } from "react";
import { Explore } from "@/features/club/Explore";
import { VerifiedPlaces } from "@/features/trust/VerifiedPlaces";

type PartId = "places" | "posts-like-yours" | "stay";

const PARTS: { id: PartId; title: string; line: string }[] = [
  {
    id: "places",
    title: "Places to visit",
    line: "Locals' secret spots. Now yours too.",
  },
  {
    id: "posts-like-yours",
    title: "Posts like yours",
    line: "Same vibe, different camera rolls.",
  },
  {
    id: "stay",
    title: "Places to stay and meet",
    line: "Verified stays. Staff have your back.",
  },
];

/**
 * Explore's three parts, folded shut at first (ARPIT, 2026-12-09). Opening one keeps the other titles
 * beside it (a column on wide screens, a row above on phones), so you can jump between them.
 */
export function ExploreParts() {
  const [open, setOpen] = useState<PartId | null>(null);
  const toggle = (id: PartId) => setOpen((o) => (o === id ? null : id));

  if (open === null)
    return (
      <ul className="m-0 list-none border-b-2 border-ink p-0">
        {PARTS.map((p) => (
          <li key={p.id} className="border-t-2 border-ink">
            <PartButton part={p} open={false} onClick={() => toggle(p.id)} />
          </li>
        ))}
      </ul>
    );

  const part = PARTS.find((p) => p.id === open)!;
  return (
    <div className="grid gap-6 md:grid-cols-[230px_minmax(0,1fr)] md:gap-10">
      <ul
        className="m-0 flex list-none gap-2 overflow-x-auto p-0 md:sticky md:top-[88px] md:flex-col md:self-start md:overflow-visible"
        aria-label="Parts of Explore"
      >
        {PARTS.map((p) => (
          <li key={p.id} className="shrink-0 md:shrink">
            <PartButton
              part={p}
              open={p.id === open}
              compact
              onClick={() => toggle(p.id)}
            />
          </li>
        ))}
      </ul>
      <div id={`part-${part.id}`} className="min-w-0">
        {part.id === "places" && <Explore only="places" />}
        {part.id === "posts-like-yours" && <Explore only="posts" />}
        {part.id === "stay" && <VerifiedPlaces bare />}
      </div>
    </div>
  );
}

function PartButton({
  part,
  open,
  compact = false,
  onClick,
}: {
  part: (typeof PARTS)[number];
  open: boolean;
  compact?: boolean;
  onClick: () => void;
}) {
  const look = open ? "bg-espresso text-ivory" : "text-ink hover:bg-ink/5";
  const body: ReactNode = (
    <>
      <span className="min-w-0 flex-1">
        <span
          className={`block font-display leading-tight font-bold tracking-[-0.02em] ${compact ? "text-[1rem]" : "text-[1.4rem] md:text-[1.7rem]"}`}
        >
          {part.title}
        </span>
        <span
          className={`mt-1 block text-[0.82rem] leading-snug ${open ? "text-ivory/85" : "text-ink2"} ${compact ? "hidden md:block" : ""}`}
        >
          {part.line}
        </span>
      </span>
      <span
        className={`shrink-0 text-lg leading-none transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        aria-hidden="true"
      >
        ⌄
      </span>
    </>
  );
  return (
    <h3 className="m-0">
      <button
        type="button"
        id={compact ? undefined : part.id}
        aria-expanded={open}
        aria-controls={open ? `part-${part.id}` : undefined}
        onClick={onClick}
        className={`flex w-full cursor-pointer items-start gap-3 text-left transition-colors ${look} ${compact ? "border-2 border-ink px-3 py-2" : "px-1 py-4 md:px-2"}`}
      >
        {body}
      </button>
    </h3>
  );
}
