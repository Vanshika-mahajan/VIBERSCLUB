"use client";

import { useState } from "react";
import { Sheet } from "@/features/plans/Sheet";
import { journeyActions, properties, propertyAt, type RaisedFlag } from "@/lib/demo/journey";
import { Avatar } from "@/components/ui";
import { viberById, vibers } from "@/lib/demo/people";
import { whatHappens, type Offender } from "@/lib/demo/trust";
import { VerifiedBadge } from "./bits";
import { Outcome } from "./Outcome";

const ELSEWHERE = "elsewhere";

/** Raise a flag: where, who, what happened. Then it says exactly what happens next. */
export function FlagSheet({ spot, viberId, onClose }: { spot?: string; viberId?: string; onClose: () => void }) {
  const [placeId, setPlaceId] = useState(() => (spot === undefined ? properties[0].id : (propertyAt(spot)?.id ?? ELSEWHERE)));
  const [offender, setOffender] = useState<Offender>("viber");
  const [who, setWho] = useState(viberId ?? "");
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<RaisedFlag | null>(null);
  const place = properties.find((p) => p.id === placeId);
  const verified = place?.verified ?? false;
  const noteError = note.trim().length < 10 ? "Say in a few words what happened." : "";
  const whoError = offender === "viber" && !who ? "Search for the Viber and pick them, or choose I don't know." : "";

  return (
    <Sheet label="Raise a flag" onClose={onClose}>
      <h3 className="display text-[1.8rem] leading-none">Raise a flag</h3>
      {done ? (
        <div className="mt-4">
          <p className="mb-4 text-ink2">Your flag is in. Here is what happens now.</p>
          <Outcome out={whatHappens({ verified }, done.offender)} />
          <button type="button" className="btn mt-5" onClick={onClose}>
            Done
          </button>
        </div>
      ) : (
        <form
          className="mt-4 grid gap-5"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (noteError || whoError) return;
            setDone(journeyActions.raise({ placeId: placeId === ELSEWHERE ? "" : placeId, offender, viberId: offender === "viber" ? who : undefined, note: note.trim() }));
          }}
        >
          <label className="block">
            <span className="block text-sm font-semibold">Where are you?</span>
            <select className="field mt-1" value={placeId} onChange={(e) => setPlaceId(e.target.value)}>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.verified ? "(verified)" : "(not verified)"}
                </option>
              ))}
              <option value={ELSEWHERE}>Somewhere else (not verified)</option>
            </select>
            <span className="mt-2 block">
              <VerifiedBadge verified={verified} />
            </span>
          </label>

          <fieldset>
            <legend className="text-sm font-semibold">Who is causing trouble?</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="chip" aria-pressed={offender === "viber"} onClick={() => setOffender("viber")}>
                A Viber
              </button>
              <button type="button" className="chip" aria-pressed={offender === "not-viber"} onClick={() => setOffender("not-viber")}>
                Someone not on Vibers Club
              </button>
              <button type="button" className="chip" aria-pressed={offender === "unknown"} onClick={() => setOffender("unknown")}>
                I don&apos;t know
              </button>
            </div>
            {offender === "viber" && (
              <div className="mt-3">
                <span id="which-viber" className="block text-sm text-muted">
                  Which Viber?
                </span>
                {who && viberById[who] ? (
                  <div className="mt-1 flex items-center gap-3 border border-line2 p-2">
                    <Avatar name={viberById[who].name} src={viberById[who].photoUrl} size={32} />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">{viberById[who].name}</span>
                    <button type="button" className="btn-ghost btn-sm" onClick={() => setWho("")}>
                      Change
                    </button>
                  </div>
                ) : (
                  <>
                    <input
                      type="search"
                      className="field mt-1"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search by name"
                      aria-labelledby="which-viber"
                      aria-invalid={tried && !!whoError}
                      autoComplete="off"
                    />
                    {query.trim() && (
                      <ul className="mt-1 max-h-56 overflow-y-auto border border-line2" aria-label="Matching Vibers">
                        {(() => {
                          const q = query.trim().toLowerCase();
                          const found = vibers.filter((v) => v.name.toLowerCase().includes(q)).slice(0, 6);
                          return found.length ? (
                            found.map((v) => (
                              <li key={v.id} className="border-b border-line last:border-b-0">
                                <button type="button" className="flex w-full items-center gap-3 p-2 text-left hover:bg-sand" onClick={() => (setWho(v.id), setQuery(""))}>
                                  <Avatar name={v.name} src={v.photoUrl} size={32} />
                                  <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold">{v.name}</span>
                                    <span className="block truncate text-xs text-muted">{v.role}</span>
                                  </span>
                                </button>
                              </li>
                            ))
                          ) : (
                            <li className="p-2 text-sm text-muted">No Viber by that name. Try another spelling, or pick &quot;I don&apos;t know&quot;.</li>
                          );
                        })()}
                      </ul>
                    )}
                  </>
                )}
                {tried && whoError && <span className="mt-1 block text-sm text-accent">{whoError}</span>}
              </div>
            )}
          </fieldset>

          <label className="block">
            <span className="block text-sm font-semibold">What happened?</span>
            <textarea className="field mt-1 min-h-24" value={note} onChange={(e) => setNote(e.target.value)} aria-invalid={tried && !!noteError} maxLength={600} />
            {tried && noteError && <span className="mt-1 block text-sm text-accent">{noteError}</span>}
          </label>

          <p className="text-sm text-ink2">
            {verified ? "Staff at this place will come to you." : offender === "viber" ? "This adds a private flag to that Viber." : offender === "unknown" ? "We keep your flag on record. You can add who it was later." : "Vibers Club cannot step in here. If you are in danger, call 112."}
          </p>
          <button type="submit" className="btn">
            Send flag
          </button>
        </form>
      )}
    </Sheet>
  );
}
