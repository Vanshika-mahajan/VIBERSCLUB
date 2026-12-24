"use client";

import { SOON } from "@/features/phone/trip";
import { useState, type FormEvent } from "react";
import { buildPlan, planKinds, validatePlan, type NewPlan, type Plan, type PlanErrors } from "@/lib/demo/plans";
import { areas, type AreaId } from "@/lib/taxonomy";

const OTHER_PLACES = false;

const step = "grid grid-cols-[30px_minmax(0,1fr)] gap-3 border-t border-line py-4";
const num = "grid h-[30px] w-[30px] place-items-center rounded-full bg-amber text-sm font-semibold text-on-amber";

/** a sensible default time: the next full hour, or 6 PM tomorrow late at night */
function defaults(now: number): Pick<NewPlan, "day" | "time"> {
  const d = new Date(now);
  const h = d.getHours() + 1;
  return h >= 23 ? { day: 1, time: "18:00" } : { day: 0, time: `${String(h).padStart(2, "0")}:00` };
}

/** New plan in about 20 seconds: what, where, when, spots, Post. No long form, no event page. */
export function NewPlanForm({ now, onPosted }: { now: number; onPosted: (p: Plan) => void }) {
  const [f, setF] = useState<NewPlan>(() => ({ kind: "sunset", custom: "", area: "old_manali", spot: "", spots: 4, ...defaults(now) }));
  const [errors, setErrors] = useState<PlanErrors>({});
  const up = (patch: Partial<NewPlan>) => setF((x) => ({ ...x, ...patch }));

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const at = Date.now();
    const e = validatePlan(f, at);
    setErrors(e);
    if (Object.keys(e).length) return;
    onPosted(buildPlan(f, at));
  };

  return (
    <form onSubmit={submit} noValidate aria-label="New plan">
      <p className="kicker mb-2">New plan</p>
      <h2 className="display mb-1 text-[1.9rem] leading-none">What are you up to?</h2>
      <p className="mb-4 text-sm text-muted">Four quick answers. People who join get a small chat with you.</p>

      <fieldset className={step}>
        <span className={num} aria-hidden="true">1</span>
        <div>
          <legend className="mb-2 font-semibold">What</legend>
          <div className="flex flex-wrap gap-2">
            {planKinds.map((k) => (
              <button key={k.id} type="button" className="chip" aria-pressed={f.kind === k.id} onClick={() => up({ kind: k.id })}>
                {k.label}
              </button>
            ))}
          </div>
          {f.kind === "other" && (
            <label className="mt-3 block">
              <span className="sr-only">Your plan</span>
              <input className="field" value={f.custom} maxLength={60} placeholder="Anyone up for momos at 8?" aria-invalid={!!errors.custom} onChange={(e) => up({ custom: e.target.value })} />
              {errors.custom && <span className="mt-1 block text-sm text-danger">{errors.custom}</span>}
            </label>
          )}
        </div>
      </fieldset>

      <fieldset className={step}>
        <span className={num} aria-hidden="true">2</span>
        <div>
          <legend className="mb-2 font-semibold">Where</legend>
          <div className="mb-2 flex flex-wrap gap-2">
            <button type="button" className="chip" aria-pressed={f.place === undefined} onClick={() => up({ place: undefined })}>
              In Manali
            </button>
            {/* Manali first (ARPIT, 2026-12-24): other places come later; flip OTHER_PLACES to bring this back */}
            {OTHER_PLACES ? (
              <button type="button" className="chip" aria-pressed={f.place !== undefined} onClick={() => up({ place: f.place ?? "" })}>
                Somewhere else
              </button>
            ) : (
              <span className="self-center text-sm text-muted">{SOON}</span>
            )}
          </div>
          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            {f.place === undefined ? (
              <label>
                <span className="sr-only">Area</span>
                <select className="field" value={f.area} onChange={(e) => up({ area: e.target.value as AreaId })}>
                  {Object.entries(areas).map(([id, a]) => (
                    <option key={id} value={id}>{a.label}</option>
                  ))}
                </select>
              </label>
            ) : (
              <label>
                <span className="sr-only">Town or city</span>
                <input className="field" value={f.place} maxLength={40} placeholder="Town or city" aria-invalid={!!errors.place} onChange={(e) => up({ place: e.target.value })} />
              </label>
            )}
            <label>
              <span className="sr-only">Spot</span>
              <input className="field" value={f.spot} maxLength={50} placeholder={f.place === undefined ? "Hampta viewpoint" : "A café or a landmark"} aria-invalid={!!errors.spot} onChange={(e) => up({ spot: e.target.value })} />
            </label>
          </div>
          <p className="mt-1 text-xs text-muted">Name a public spot, never your live location.</p>
          {errors.place && <p className="mt-1 text-sm text-danger">{errors.place}</p>}
          {errors.spot && <p className="mt-1 text-sm text-danger">{errors.spot}</p>}
        </div>
      </fieldset>

      <fieldset className={step}>
        <span className={num} aria-hidden="true">3</span>
        <div>
          <legend className="mb-2 font-semibold">When</legend>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="chip" aria-pressed={f.day === 0} onClick={() => up({ day: 0 })}>Today</button>
            <button type="button" className="chip" aria-pressed={f.day === 1} onClick={() => up({ day: 1 })}>Tomorrow</button>
            <label className="ml-1">
              <span className="sr-only">Time</span>
              <input type="time" className="field w-auto py-1.5" value={f.time} aria-invalid={!!errors.time} onChange={(e) => up({ time: e.target.value })} />
            </label>
          </div>
          {errors.time && <p className="mt-1 text-sm text-danger">{errors.time}</p>}
        </div>
      </fieldset>

      <fieldset className={step}>
        <span className={num} aria-hidden="true">4</span>
        <div>
          <legend className="mb-2 font-semibold">Spots</legend>
          <div className="flex items-center gap-3">
            <button type="button" className="btn-ghost btn-sm w-9 px-0" aria-label="One spot fewer" disabled={f.spots <= 2} onClick={() => up({ spots: f.spots - 1 })}>−</button>
            <output className="min-w-16 text-center font-display text-2xl font-bold" aria-live="polite">{f.spots}</output>
            <button type="button" className="btn-ghost btn-sm w-9 px-0" aria-label="One spot more" disabled={f.spots >= 12} onClick={() => up({ spots: f.spots + 1 })}>+</button>
            <span className="text-sm text-muted">people, you included</span>
          </div>
        </div>
      </fieldset>

      <div className="flex items-center justify-between gap-3 border-t border-ink pt-4">
        <p className="text-xs text-muted">The chat closes on its own after the plan.</p>
        <button type="submit" className="btn">Post plan</button>
      </div>
    </form>
  );
}
