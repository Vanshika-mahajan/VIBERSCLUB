"use client";

import { areaFromText, areaIds, areaLabel } from "./areas";
import { useEffect, useRef, useState } from "react";
import { StartScene, useSceneFinish } from "@/features/phone/TripStart";
import { isOpen, places, SOON, trip, useTrip } from "@/features/phone/trip";
import { actions } from "@/lib/demo/store";
import { placeFirst, usePlaceState, type Mood } from "./PlaceFirst";
import t from "@/features/phone/trip.module.css";
import s from "./placefirst.module.css";

/** "Not sure yet?": a vibe, and the places that have it (idea 4) */
const vibes: { id: string; label: string; line: string; places: string[] }[] = [
  // Manali first (ARPIT, 2026-12-24): a vibe with no open place says coming soon, naming none
  { id: "snow", label: "Snow", line: "Cold hands, warm chai.", places: ["Manali"] },
  { id: "beach", label: "Beach", line: "Sand in everything. Worth it.", places: [] },
  { id: "cafe", label: "Cafés", line: "One more cup, then we explore.", places: ["Manali"] },
  { id: "party", label: "Party", line: "Sleep is for the bus home.", places: ["Manali"] },
];

/** the one optional tap after the place (idea 2) */
const moods: { id: Exclude<Mood, "">; label: string; line: string }[] = [
  { id: "here", label: "I'm here now", line: "Show me who's around today." },
  { id: "soon", label: "Going soon", line: "Dates? Still deciding." },
  { id: "dreaming", label: "Just dreaming", line: "Follow it. We'll nudge you." },
];

/**
 * The place-first start (ARPIT, 2026-12-22): on the two Vibers' scene, the only question is where.
 * After it comes one tap you can skip, then the pair meet and the club opens on that place.
 * Changing the place later is the same question without the scene.
 */
export function PlaceStart() {
  const tr = useTrip();
  const { looking } = usePlaceState();
  const [leaving, setLeaving] = useState(false);

  // /preview/place?again shows the start from scratch (for trying the demo more than once)
  useEffect(() => {
    if (!location.search.includes("again")) return;
    trip.setPlace("");
    placeFirst.setMood("", "");
    placeFirst.look(false);
    placeFirst.setArea("");
    actions.updateMe({ dateFrom: "", dateTo: "" });
    history.replaceState(null, "", location.pathname);
  }, []);

  // "Show me what's on" keeps the start away on later visits too (ARPIT, 2026-12-22)
  const open = !!tr && !tr.skipped && (tr.editing || (!tr.place && !looking));
  if (!tr || (!open && !leaving)) return null;
  if (tr.editing) return <Ask key="edit" startPlace={tr.place} />;
  return (
    <StartScene onLeave={() => setLeaving(true)} onGone={() => setLeaving(false)}>
      <SceneAsk />
    </StartScene>
  );
}

function SceneAsk() {
  const finish = useSceneFinish();
  return <Ask startPlace="" onScene onFinish={finish} />;
}

function Ask({
  startPlace,
  onScene = false,
  onFinish = (save) => save(),
}: {
  startPlace: string;
  onScene?: boolean;
  onFinish?: (save: () => void) => void;
}) {
  const { mood: mood0 } = usePlaceState();
  const { area: area0 } = usePlaceState();
  const [phase, setPhase] = useState<"place" | "vibes" | "area" | "mood">("place");
  // each step remembers the one before it, so Back undoes a choice (ARPIT, 2026-12-24)
  const [trail, setTrail] = useState<(typeof phase)[]>([]);
  const go = (next: typeof phase) => {
    setTrail((tr) => [...tr, phase]);
    setPhase(next);
  };
  const back = () => {
    setPhase(trail.at(-1) ?? "place");
    setTrail((tr) => tr.slice(0, -1));
  };
  const backButton = (
    <button type="button" className={s.back} onClick={back}>
      <span aria-hidden="true">‹ </span>Back
    </button>
  );
  const [area, setArea] = useState(area0);
  const [place, setPlace] = useState(startPlace);
  const [tried, setTried] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const [inPick, setInPick] = useState(false);
  const typed = place.trim();
  const exact = places.some((p) => p.toLowerCase() === typed.toLowerCase());
  const shown = exact || !typed ? places : places.filter((p) => p.toLowerCase().includes(typed.toLowerCase()));
  const listOn = !onScene || inPick;
  // Manali first: "manali" or an area of it ("Kasol") is Manali (2026-12-24)
  const where = isOpen(typed) ? "Manali" : typed.split(",")[0];

  useEffect(() => {
    if (!onScene) box.current?.focus();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [onScene]);
  // each step's question takes focus, so a screen reader hears it
  useEffect(() => {
    if (phase !== "place") head.current?.focus();
  }, [phase]);

  const pick = (p: string) => {
    setPlace(p);
    setInPick(false);
    box.current?.blur();
  };
  const toMood = () => {
    if (!typed || !isOpen(typed)) {
      setTried(true);
      box.current?.focus();
      return;
    }
    // typed an area ("Kasol", "Old Manali"): we know where in Manali already
    const known = areaFromText(typed);
    if (known) {
      setArea(known);
      go("mood");
    } else go("area");
  };
  const done = (mood: Mood) =>
    onFinish(() => {
      trip.setPlace("Manali");
      placeFirst.setArea(area);
      placeFirst.setMood(mood, "Manali");
      scrollTo({ top: 0 });
    });

  return (
    <div className={onScene ? `${t.step} ${t.onScene}` : t.step} role="dialog" aria-modal="true" aria-labelledby="pf-q">
      <div className={t.inner}>
        <span className={t.logo}>
          <b>VIBERS</b> CLUB
        </span>

        {phase === "place" && (
          <>
            <h2 id="pf-q" className={t.q}>
              Where to?
            </h2>
            {!onScene && <p className={t.sub}>Just the place. Dates can wait.</p>}
            <div
              className={t.pick}
              onFocus={() => setInPick(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setInPick(false);
              }}
            >
              <label htmlFor="pf-place">Place</label>
              <input
                id="pf-place"
                ref={box}
                type="text"
                autoComplete="off"
                placeholder={onScene ? "Type a place, or tap for the list" : "Type a place, or pick one below"}
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && toMood()}
              />
              <ul aria-label="Places" className={t.list} hidden={!listOn} onMouseDown={(e) => e.preventDefault()}>
                {shown.map((p) => (
                  <li key={p}>
                    <button type="button" aria-pressed={place === p} onClick={() => pick(p)}>
                      {p}
                    </button>
                  </li>
                ))}
                <li className={t.soon}>{typed && !exact ? `Not there yet. ${SOON}.` : `${SOON}.`}</li>
              </ul>
            </div>
            <button type="button" className={s.unsure} onClick={() => go("vibes")}>
              Not sure yet? Pick a vibe
            </button>
            <p className={t.nudge} role="status">
              {!tried ? "" : !typed ? "Somewhere first. Type a place or pick one." : !isOpen(typed) ? `We're in Manali for now. ${SOON}.` : ""}
            </p>
            <button type="button" className={t.go} onClick={toMood}>
              {typed && isOpen(typed) ? `${where}, let's go` : "Ready to be a Viber"}
            </button>
          </>
        )}

        {phase === "vibes" && (
          <>
            <h2 id="pf-q" ref={head} tabIndex={-1} className={t.q}>
              What&apos;s the vibe?
            </h2>
            <ul className={s.vibes}>
              {vibes.map((v) => (
                <li key={v.id} className={s.vibe}>
                  <b>{v.label}</b>
                  <small>{v.line}</small>
                  <span className={s.vibePlaces}>
                    {v.places.length === 0 && <small className={s.vibeSoon}>Coming soon</small>}
                    {v.places.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          setPlace(p);
                          go("area");
                        }}
                      >
                        {p.split(",")[0]}
                      </button>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            <button type="button" className={t.skip} onClick={back}>
              Back to typing a place
            </button>
          </>
        )}

        {phase === "area" && (
          <>
            {backButton}
            <h2 id="pf-q" ref={head} tabIndex={-1} className={t.q}>
              Where in Manali?
            </h2>
            <p className={s.areaSub}>Roughly. It puts what&apos;s near you first and hides nothing.</p>
            <ul className={s.areas}>
              {areaIds.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    aria-pressed={area === id}
                    onClick={() => {
                      setArea(id);
                      go("mood");
                    }}
                  >
                    {areaLabel(id)}
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className={t.skip}
              onClick={() => {
                setArea("");
                go("mood");
              }}
            >
              Not sure yet, all of Manali
            </button>
          </>
        )}

        {phase === "mood" && (
          <>
            {backButton}
            <h2 id="pf-q" ref={head} tabIndex={-1} className={t.q}>
              {area ? `${areaLabel(area)}, Manali` : where}. Where are you with it?
            </h2>
            <ul className={s.moods}>
              {moods.map((m) => (
                <li key={m.id}>
                  <button type="button" aria-pressed={!onScene && mood0 === m.id} onClick={() => done(m.id)}>
                    <b>{m.label}</b>
                    <small>{m.line}</small>
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className={t.skip} onClick={() => done(onScene ? "" : mood0)}>
              Skip, just show me {where}
            </button>
          </>
        )}

        {phase !== "mood" && phase !== "area" && (
          <button
            type="button"
            className={t.skip}
            onClick={() => onFinish(() => {
              if (!onScene) return trip.setPlace(startPlace);
              placeFirst.look(true);
              trip.skip();
            })}
          >
            {onScene ? "Show me what's on" : "Keep my place"}
          </button>
        )}
      </div>
    </div>
  );
}
