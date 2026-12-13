"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Empty } from "@/components/ui";
import { useInPreview } from "@/features/polish/polish";
import { useDemo } from "@/lib/demo/store";
import { usePlansState } from "@/lib/demo/plans";

/*
 * Vibey's three moments on the site (ARPIT, 2026-12-13, ideas 1, 2 and 4), on /preview only:
 *   loading  - he reads the map while Discover finds Vibers on your dates
 *   empty    - sleepy, in the Cozy sweater, beside a nudge
 *   success  - a cheer when a connection says yes or you get into a plan
 * Calm on purpose: he moves only when something happens. three.js loads only when he shows.
 */

const Mini = dynamic(() => import("./VibeyMini").then((m) => m.VibeyMini), {
  ssr: false,
  loading: () => <div style={{ width: 0, height: 0 }} />,
});

/** an empty screen; on /preview Vibey dozes above the nudge */
export function VibeyEmpty({ children, quiet = "Quiet here." }: { children: ReactNode; quiet?: string }) {
  const preview = useInPreview();
  if (!preview) return <Empty>{children}</Empty>;
  return (
    <div className="flex flex-col items-center gap-1 rounded-[2px] border border-dashed border-line2 px-6 pt-4 pb-8 text-center text-muted">
      <Mini pose="sleepy" outfit="cozy" size={128} sitting />
      <p className="font-display text-lg font-bold text-ink">{quiet}</p>
      <div>{children}</div>
    </div>
  );
}

/**
 * Discover's search moment: on /preview, Vibey reads the map for a beat whenever your dates change
 * (the API call will sit here once Discover is real). Shows `children` once he is done.
 */
export function VibeyFinding({ watch, children }: { watch: string; children: ReactNode }) {
  const preview = useInPreview();
  // the dates he has finished looking up; while they differ from `watch`, he is still reading
  const [done, setDone] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const timer = useRef(0);
  const look = useRef(() => {});
  // he only starts reading once you can see him (the chapter may open folded)
  useEffect(() => {
    look.current = () => {
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setDone(watch), 1400);
    };
    if (seen.current) look.current();
  }, [watch]);
  const busy = preview && done !== watch;
  useEffect(() => {
    const el = box.current;
    if (!busy || !el) return;
    const io = new IntersectionObserver(([e]) => {
      seen.current = e.isIntersecting;
      if (e.isIntersecting) look.current();
    });
    io.observe(el);
    return () => io.disconnect();
  }, [busy]);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!busy) return <>{children}</>;
  return (
    <div ref={box} role="status" className="flex items-center gap-4 border border-line2 px-5 py-4">
      <Mini pose="map" size={112} />
      <p className="text-ink2">
        <span className="block font-display text-lg font-bold text-ink">Checking the map…</span>
        Finding Vibers on your dates.
      </p>
    </div>
  );
}

type Cheer = { id: number; line: string };

/** watches connections and plans; on /preview a small Vibey cheers in the corner when one lands */
export function VibeyCheers() {
  const preview = useInPreview();
  const connected = useDemo((s) => Object.values(s.connections).filter((c) => c === "connected").length);
  const joined = usePlansState().joined.length;
  const last = useRef<{ connected: number; joined: number } | null>(null);
  const [cheer, setCheer] = useState<Cheer | null>(null);

  useEffect(() => {
    const prev = last.current;
    last.current = { connected, joined };
    if (!preview || !prev) return;
    let line = "";
    if (connected > prev.connected) line = "You're connected. Say hi first.";
    else if (joined > prev.joined) line = "You're in. See you there.";
    if (!line) return;
    setCheer({ id: Date.now(), line });
  }, [preview, connected, joined]);

  useEffect(() => {
    if (!cheer) return;
    const t = setTimeout(() => setCheer(null), 3600);
    return () => clearTimeout(t);
  }, [cheer]);

  if (!preview || !cheer) return null;
  return (
    <div
      key={cheer.id}
      role="status"
      className="fixed right-4 bottom-20 z-50 flex items-center gap-2 border border-ink bg-ivory py-1 pr-5 pl-1 md:right-8 md:bottom-8"
    >
      <Mini pose="cheer" size={88} />
      <p className="font-display text-base font-bold text-ink">{cheer.line}</p>
    </div>
  );
}
