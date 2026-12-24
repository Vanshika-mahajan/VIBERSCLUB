"use client";

import { useState } from "react";
import { Avatar, toast } from "@/components/ui";
import { planPhoto } from "@/features/daily/daily";
import { TableCard, tableCode } from "@/features/daily/Extras";
import { useStep } from "@/features/daily/NextDemo";
import { usePlanWhere } from "@/features/placefirst/facts";
import { genderOf, journeyActions } from "@/lib/demo/journey";
import { firstName, viberById } from "@/lib/demo/people";
import { type Plan, peopleIn, planActions, spotsLeft, usePlansState, whenLabel } from "@/lib/demo/plans";
import { joinRule } from "@/lib/demo/trust";
import g from "./groupday.module.css";
import { Sheet } from "./Sheet";

/*
 * ARPIT's screens, steps 2 to 8 (2026-12-24, "complete all steps"), only on /preview/home until approved:
 * 2 Take a seat · 3 Pick a song, say hello · 4 the chat opens on where you meet · 5 the table card
 * 7 the plan's own page (photo, time, spot, who's going) · 8 the group photo before Stay in touch.
 * Step 6 (Vote together) is the trip group chat's poll turning into a plan (PhoneClub.tsx).
 */

const name = (id: string) => (viberById[id] ? firstName(viberById[id]) : "A Viber");

/** the host's question for the table, one per kind of plan */
const question: Record<Plan["kind"], string> = {
  cafe: "Everyone brings one thing they'd do here again. What's yours?",
  hike: "Last one up buys chai. Who's slowest, honestly?",
  sunset: "One song for the last light. What would you play?",
  jam: "We're each picking one song. What would you play on a mountain drive?",
  food: "Order one dish nobody else would. What are you trying?",
  other: "Tell the table one thing you came to Manali for.",
};

const SONGS = [
  { id: "folk", title: "Indie folk", line: "Guitar", art: "/daily/song-folk.webp", hi: "What's the first song you play on a road trip?" },
  { id: "night", title: "Night drive", line: "Soft synth", art: "/daily/song-night.webp", hi: "Best song for a drive after dark?" },
  { id: "radio", title: "Retro radio", line: "Piano", art: "/daily/song-radio.webp", hi: "Which old song do you still know every word of?" },
] as const;
type Song = (typeof SONGS)[number];
const hostSong = (p: Plan): Song => SONGS[[...p.id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % SONGS.length];

/** step 2 onwards: "Meet them" opens the table, then the song and the hello once you're in */
export function GroupDaySheet({ plan: p, now, onClose, onChat }: { plan: Plan; now: number; onClose: () => void; onChat: () => void }) {
  const s = usePlansState();
  const songs = useStep(3);
  const planWhere = usePlanWhere();
  const [stage, setStage] = useState<"seat" | "song" | "hello">("seat");
  const [song, setSong] = useState<Song | null>(null);
  const [hi, setHi] = useState("");
  const host = name(p.hostId);
  const approve = joinRule(genderOf(p.hostId)) === "approve";
  const left = spotsLeft(s, p);
  const people = [p.hostId, ...p.goingIds].filter((id) => viberById[id]);

  const join = () => {
    if (approve) {
      journeyActions.ask(p.id);
      toast(`Asked ${host}. They pick who joins, and you'll hear back here.`);
      onClose();
      return;
    }
    planActions.join(p.id);
    if (songs) setStage("song");
    else onChat();
  };

  if (stage === "song")
    return (
      <Sheet label="Pick a song" onClose={onClose}>
        <p className="kicker mb-2">{p.title}</p>
        <h2 className="display pr-10 text-[1.8rem] leading-none">Pick a song</h2>
        <p className="mt-2 text-ink2">Choose one to see who at the table likes it too.</p>
        <div className={g.songs} role="radiogroup" aria-label="Songs">
          {SONGS.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={song?.id === x.id} className={g.song} onClick={() => setSong(x)}>
              <img src={x.art} alt="" />
              <span>
                <b className="block">{x.title}</b>
                <span className="text-sm text-ink2">{x.line}</span>
              </span>
              <span className={g.dot} aria-hidden="true" />
            </button>
          ))}
        </div>
        <p className={g.note}>Only this group sees your pick when you share it.</p>
        <button
          type="button"
          className="btn mt-4 w-full"
          disabled={!song}
          onClick={() => {
            if (song) setHi(song.hi);
            setStage("hello");
          }}
        >
          Share my pick <span className="arrow" aria-hidden="true">→</span>
        </button>
        <button type="button" className="link mx-auto mt-3 block text-sm" onClick={onChat}>
          Skip and open the chat
        </button>
      </Sheet>
    );

  if (stage === "hello" && song) {
    const theirs = hostSong(p);
    const same = theirs.id === song.id;
    return (
      <Sheet label="Say hello" onClose={onClose}>
        <h2 className="display pr-10 text-center text-[1.8rem] leading-none">{same ? "Same song!" : "Good pick."}</h2>
        <p className="mt-2 text-center text-ink2">
          {same ? `You and ${host} both picked ${song.title}.` : `${host} went for ${theirs.title}. Different taste, same table.`}
        </p>
        <div className={g.match}>
          <span className="grid justify-items-center gap-1 text-sm font-semibold">
            <Avatar name="You" size={56} />
            You
          </span>
          <img className={g.art} src={song.art} alt={song.title} />
          <span className="grid justify-items-center gap-1 text-sm font-semibold">
            <Avatar name={viberById[p.hostId]?.name ?? host} src={viberById[p.hostId]?.photoUrl} size={56} />
            {host}
          </span>
        </div>
        <form
          className="mt-4 border border-ink p-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (planActions.send(p, hi, Date.now())) onChat();
          }}
        >
          <label className="block">
            <b className="mb-2 block">Want to say hi?</b>
            <textarea className="field min-h-20" value={hi} maxLength={1000} onChange={(e) => setHi(e.target.value)} />
          </label>
          <button type="submit" className="btn mt-3 w-full" disabled={!hi.trim()}>
            Send to the group <span className="arrow" aria-hidden="true">→</span>
          </button>
        </form>
        <button type="button" className="link mx-auto mt-3 block text-sm" onClick={onChat}>
          Go to the chat without sending
        </button>
      </Sheet>
    );
  }

  // the table: everyone in their seat, yours empty at the bottom
  const seats = people.slice(0, 5);
  const ring = seats.length + 1;
  return (
    <Sheet label={`Take a seat: ${p.title}`} onClose={onClose}>
      <h2 className="display pr-10 text-center text-[1.9rem] leading-none">{p.title}</h2>
      <p className="mt-2 text-center">
        {whenLabel(p.startsAt, now)} · {p.spot}
      </p>
      <p className="text-center text-sm text-ink2">
        {planWhere(p)} · {left === 1 ? "1 seat left" : `${left} seats left`}
      </p>
      <div className={g.table} role="img" aria-label={`${people.map(name).join(", ")} are in. Your seat is empty.`}>
        <span className={g.disc} />
        <span className={g.label} aria-hidden="true">
          {peopleIn(s, p)} of {p.spots}
        </span>
        {seats.map((id, i) => {
          const a = Math.PI / 2 + ((i + 1) / ring) * Math.PI * 2;
          return (
            <span key={id} className={g.seat} style={{ left: `${50 + 46 * Math.cos(a)}%`, top: `${50 + 46 * Math.sin(a)}%` }} aria-hidden="true">
              <Avatar name={viberById[id].name} src={viberById[id].photoUrl} size={58} />
              <span className={g.tag}>{name(id)}</span>
            </span>
          );
        })}
        <span className={g.seat} style={{ left: "50%", top: "96%" }} aria-hidden="true">
          <span className={g.mine}>+</span>
          <span className={g.tag}>Your seat</span>
        </span>
      </div>
      <div className="flex items-start gap-3 border border-ink bg-accent-wash p-3">
        <Avatar name={viberById[p.hostId]?.name ?? host} src={viberById[p.hostId]?.photoUrl} size={44} />
        <p className="text-[0.95rem]">
          <b className="block">{host} is hosting</b>&ldquo;{question[p.kind]}&rdquo;
        </p>
      </div>
      <button type="button" className="btn mt-4 w-full" disabled={left === 0} onClick={join}>
        {approve ? `Ask ${host} to join` : "Join this group"} <span className="arrow" aria-hidden="true">→</span>
      </button>
      <p className="mt-3 text-center text-sm text-ink2">The group will see your name and photo.</p>
    </Sheet>
  );
}

/** steps 4 and 7: the top of a plan's chat. 7 adds the plan's own page: photo, time, spot, who's going */
export function PlanTop({ plan: p, now }: { plan: Plan; now: number }) {
  const meet = useStep(4);
  const card = useStep(5);
  const page = useStep(7);
  const [open, setOpen] = useState(false);
  if (!meet) return null;
  const going = [p.hostId, ...p.goingIds].filter((id) => viberById[id]).map(name);
  const c = tableCode(p);
  return (
    <>
      {page && (
        <>
          <ul className={g.facts}>
            <li>
              <b>Meet at {whenLabel(p.startsAt, now)}</b>
              {p.spot}
            </li>
            {going.length > 0 && (
              <li>
                <b>{going.length === 1 ? `${going[0]} is going.` : `${going.slice(0, -1).join(", ")} and ${going.at(-1)} are going.`}</b>
                You make it {going.length + 1}.
              </li>
            )}
          </ul>
        </>
      )}
      <div className={g.meeting}>
        <b className="block">You&apos;re meeting at {p.spot}.</b>
        <span className="text-sm text-ink2">Look for someone holding up the {c.word.toLowerCase()} card.</span>
        {card && (
          <button type="button" className="btn-ghost btn-sm mt-3 w-full bg-ivory" onClick={() => setOpen(true)}>
            Show our table card <span aria-hidden="true">↗</span>
          </button>
        )}
      </div>
      {open && <TableCard plan={p} onClose={() => setOpen(false)} />}
    </>
  );
}

/** step 7: the plan's photo, first thing on its page */
export function PlanPhoto({ plan: p }: { plan: Plan }) {
  if (!useStep(7)) return null;
  return <div className={g.photo} style={{ backgroundImage: `url(${planPhoto(p)})` }} aria-hidden="true" />;
}

/** step 8: the group photo, after a plan that went well */
export function GroupPhoto({ plan: p }: { plan: Plan }) {
  if (!useStep(8)) return null;
  return (
    <figure className={g.group}>
      <img src="/daily/selfie.webp" alt={`The group after ${p.title}`} />
      <p>
        <b>{name(p.hostId)} shared this</b>
        <span className="text-ink2">Group only</span>
      </p>
    </figure>
  );
}
