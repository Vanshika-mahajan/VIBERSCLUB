"use client";

import { useDaily } from "@/features/daily/daily";
import { useState } from "react";
import { toast } from "@/components/ui";
import { journeyActions, useJourney } from "@/lib/demo/journey";
import { cellCenter, cellOf, distanceLabel, hexMap, spotPoint } from "@/lib/demo/nearby";
import { whenLabel } from "@/lib/demo/plans";
import { actions, useDemo } from "@/lib/demo/store";
import { useToday } from "@/lib/demo/useToday";
import { areas, type AreaId } from "@/lib/taxonomy";
import { useNearby } from "./useNearby";

const W = 300;
const H = 260;

/**
 * Plans near you (ARPIT, 2026-12-09): a little map of the hexagons around yours, the plans in them,
 * and alerts when a new one appears nearby. Where you are is your area, or your phone's location
 * turned into a hexagon on this device; only the hexagon is kept.
 */
export function NearbyPlans() {
  const tidy = useDaily(); // /preview/daily drops filler lines (ARPIT, 2026-12-20)
  const today = useToday();
  const area = useDemo((s) => s.me.area);
  const { nearby } = useJourney();
  const { center, near } = useNearby();
  const [locating, setLocating] = useState(false);

  // project the hexagons around mine onto the little map
  const anywhere = nearby.rings === "any";
  // anywhere: draw enough rings to reach the valley's plans (at most 8)
  const drawn: number = nearby.rings === "any" ? Math.min(8, Math.max(3, ...near.filter((n) => Number.isFinite(n.rings)).map((n) => n.rings))) : nearby.rings;
  const hexes = hexMap(center, drawn);
  const pts = hexes.flatMap((h) => h.outline);
  const lat0 = Math.min(...pts.map((p) => p[0]));
  const lat1 = Math.max(...pts.map((p) => p[0]));
  const lng0 = Math.min(...pts.map((p) => p[1]));
  const lng1 = Math.max(...pts.map((p) => p[1]));
  const k = Math.cos((cellCenter(center)[0] * Math.PI) / 180);
  const scale = Math.min((W - 16) / ((lng1 - lng0) * k), (H - 16) / (lat1 - lat0));
  const xy = ([lat, lng]: [number, number]) => [8 + (lng - lng0) * k * scale + (W - 16 - (lng1 - lng0) * k * scale) / 2, 8 + (lat1 - lat) * scale + (H - 16 - (lat1 - lat0) * scale) / 2];
  const planCells = new Set(near.map((n) => n.cell));

  const useMyLocation = () => {
    if (!navigator.geolocation) return toast("This browser can't share a location.");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // turned into a hexagon here, on the device; the point itself is not kept
        journeyActions.setNearby({ cell: cellOf([pos.coords.latitude, pos.coords.longitude]) });
        setLocating(false);
        toast("Using your hexagon. Only the hexagon is kept, never the exact spot.");
      },
      () => {
        setLocating(false);
        toast("Location was not shared. We'll use your area instead.");
      },
      { maximumAge: 600_000, timeout: 10_000 },
    );
  };

  return (
    <section aria-labelledby="nearby-title" className="mb-12 border-2 border-ink">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-espresso px-5 py-3 text-ivory">
        <h2 id="nearby-title" className="font-display text-[1.25rem] leading-none font-bold tracking-[-0.02em]">
          Plans near you
        </h2>
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <span>Tell me about new plans nearby</span>
          <input type="checkbox" role="switch" className="peer sr-only" checked={nearby.on} onChange={(e) => journeyActions.setNearby({ on: e.target.checked })} />
          <span
            aria-hidden="true"
            className="relative h-7 w-12 shrink-0 rounded-full bg-silver transition peer-checked:bg-amber peer-focus-visible:ring-3 peer-focus-visible:ring-focus/40 after:absolute after:top-1 after:left-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:after:translate-x-5"
          />
        </label>
      </header>
      <div className="grid gap-6 p-5 md:grid-cols-[300px_minmax(0,1fr)] md:gap-8">
        <figure>
          <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={`Map of ${hexes.length} hexagons around you, ${near.length} with plans`}>
            {hexes.map((h) => (
              <polygon
                key={h.cell}
                points={h.outline.map((p) => xy(p).join(",")).join(" ")}
                fill={h.ring === 0 ? "#2A1B13" : planCells.has(h.cell) ? "rgba(213,133,31,0.28)" : h.ring === 1 ? "rgba(58,68,43,0.14)" : "rgba(58,68,43,0.06)"}
                stroke={planCells.has(h.cell) ? "#D5851F" : "rgba(42,27,19,0.35)"}
                strokeWidth={planCells.has(h.cell) ? 2 : 1}
              />
            ))}
            {near.filter((n) => n.rings <= drawn).map((n) => {
              const [x, y] = xy(spotPoint(n.plan));
              return <circle key={n.plan.id} cx={x} cy={y} r={5} fill="#D5851F" stroke="#2A1B13" strokeWidth={1.5} />;
            })}
            {(() => {
              const [x, y] = xy(cellCenter(center));
              return (
                <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#F7F2E8">
                  You
                </text>
              );
            })()}
          </svg>
          <figcaption className="mt-2 text-xs text-muted">{tidy ? "Dark: you. Amber: a plan." : "Each hexagon is about 0.7 km². Dark: yours. Amber: has a plan."}</figcaption>
        </figure>
        <div className="min-w-0">
          <div className="flex flex-wrap items-end gap-4">
            <label className="text-sm">
              <span className="block font-semibold">You are near</span>
              <select
                className="field mt-1 w-auto"
                value={nearby.cell ? "here" : area}
                onChange={(e) => {
                  if (e.target.value === "here") return;
                  journeyActions.setNearby({ cell: null });
                  actions.updateMe({ area: e.target.value as AreaId });
                }}
              >
                {nearby.cell && <option value="here">My location (hexagon)</option>}
                {Object.entries(areas).map(([id, a]) => (
                  <option key={id} value={id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="btn-ghost btn-sm" onClick={useMyLocation} disabled={locating}>
              {locating ? "Finding your hexagon…" : "Use my location"}
            </button>
          </div>
          <fieldset className="mt-4 min-w-0">
            <legend className="text-sm font-semibold">How far</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {([1, 2, 3] as const).map((r) => (
                <button key={r} type="button" className="chip" aria-pressed={nearby.rings === r} onClick={() => journeyActions.setNearby({ rings: r })}>
                  {r} {r === 1 ? "ring" : "rings"} · ~{Math.round(r * 0.9)} km
                </button>
              ))}
              <button type="button" className="chip" aria-pressed={anywhere} onClick={() => journeyActions.setNearby({ rings: "any" })}>
                Anywhere
              </button>
            </div>
          </fieldset>
          <ul className="mt-5 border-b border-line">
            {near.length === 0 ? (
              <li className="border-t border-line py-3 text-sm text-muted">{anywhere ? "No open plans anywhere right now. Post one." : "No plans in these hexagons right now. Try more rings, Anywhere, or post one."}</li>
            ) : (
              near.slice(0, anywhere ? 8 : 5).map((n) => (
                <li key={n.plan.id} className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line py-2.5">
                  <span className="font-semibold">{n.plan.title}</span>
                  <span className="text-sm text-muted">
                    {distanceLabel(n.rings, n.plan.place)}
                    {today ? ` · ${whenLabel(n.plan.startsAt, today.getTime())}` : ""}
                  </span>
                </li>
              ))
            )}
          </ul>
          {(!tidy || !nearby.on) && <p className="mt-3 text-xs text-muted">{nearby.on ? (anywhere ? "Every new plan, wherever it is, shows up under the bell." : "New plans in these hexagons show up under the bell.") : "Alerts are off. Turn them on to hear about new plans nearby."}</p>}
        </div>
      </div>
    </section>
  );
}
