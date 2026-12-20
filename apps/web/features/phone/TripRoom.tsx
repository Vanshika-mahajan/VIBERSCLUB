"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Avatar, toast } from "@/components/ui";
import { useJoin, useOnMyDates } from "@/features/daily/Today";
import { Sheet } from "@/features/plans/Sheet";
import { firstName, viberById } from "@/lib/demo/people";
import {
  allPlans,
  isIn,
  placeLabel,
  planStatus,
  usePlansState,
  whenLabel,
} from "@/lib/demo/plans";
import { parseDay } from "@/lib/demo/dates";
import { useDemo } from "@/lib/demo/store";
import { useTrip } from "./trip";

/**
 * The trip room (ARPIT, 2026-12-20, "Trip rooms plan"): the group chat of Vibers on your dates.
 * Rooms are per place with 30 seats; you join when you set your trip and your seat ends on your
 * last day; you read the last 7 days from before you joined; everyone is in the member list (no
 * quiet mode); leave or switch any time; plans and cab splits are cards you join with one tap.
 * Sample data only: the API makes rooms, seats and messages real later.
 */

const CAP = 30;
const DAY = 86_400_000;
const short = (d: Date) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const midnight = (t: number) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

type Line =
  | { kind: "day"; label: string }
  | { kind: "joined" }
  | { kind: "msg"; from: string; text: string }
  | { kind: "plan" }
  | { kind: "cab" };

/** what the room said before you arrived, oldest first; `who` fills in real Vibers on your dates */
const script = (who: (i: number) => string): Line[] => [
  { kind: "day", label: "7 days ago" },
  {
    kind: "msg",
    from: who(0),
    text: "Landed. It's colder than the weather app promised.",
  },
  { kind: "msg", from: who(1), text: "The weather app has never been here." },
  { kind: "day", label: "4 days ago" },
  {
    kind: "msg",
    from: who(2),
    text: "Anyone know a café that opens before 9? Asking for my headache.",
  },
  {
    kind: "msg",
    from: who(0),
    text: "The one with the blue door near the bridge. Order the thukpa, not the coffee.",
  },
  { kind: "day", label: "Yesterday" },
  {
    kind: "msg",
    from: who(3),
    text: "Sunset from the ridge was unreal. Sharing photos once I can feel my hands.",
  },
  { kind: "joined" },
  { kind: "day", label: "Today" },
  {
    kind: "msg",
    from: who(1),
    text: "Bus from Delhi gets in at 6. Who wants to split a cab up?",
  },
  { kind: "cab" },
  {
    kind: "msg",
    from: who(2),
    text: "Momos at 7, then we see where the night goes.",
  },
  { kind: "plan" },
];

/** where someone is in their trip, in plain words */
function stage(f: Date, t: Date, today: number) {
  const start = Math.round((midnight(f.getTime()) - today) / DAY);
  const end = Math.round((midnight(t.getTime()) - today) / DAY);
  if (start > 0)
    return start === 1 ? "arrives tomorrow" : `arrives in ${start} days`;
  if (end <= 0) return "last day";
  return end === 1 ? "1 day left" : `${end} days left`;
}

const nameOf = (id: string) =>
  id === "me" ? "You" : viberById[id] ? firstName(viberById[id]) : "A Viber";

export function TripRoom({
  now,
  onClose,
}: {
  now: number;
  onClose: () => void;
}) {
  const me = useDemo((d) => d.me);
  const trip = useTrip();
  const place = trip?.place || "Manali";
  const around = useOnMyDates(now);
  const plans = usePlansState();
  const join = useJoin();

  const [room, setRoom] = useState(2);
  const [view, setView] = useState<"chat" | "members" | "switch" | "leave">(
    "chat",
  );
  const [left, setLeft] = useState(false);
  const [cabIn, setCabIn] = useState(false);
  const [lastDay, setLastDay] = useState(false);
  const [text, setText] = useState("");
  const [mine, setMine] = useState<string[]>([]);

  const today = midnight(now);
  const from = me.dateFrom ? parseDay(me.dateFrom) : new Date(today);
  const to = me.dateTo ? parseDay(me.dateTo) : from;

  // the room's people: Vibers on your dates, then you; the count is what the room holds
  const people = useMemo(
    () => around.filter((x) => x.stay.kind === "visiting").slice(0, 23),
    [around],
  );
  const rooms = [
    { n: 1, count: CAP },
    { n: 2, count: room === 2 ? people.length + 1 : people.length },
    { n: 3, count: room === 3 ? 12 : 11 },
  ];
  const here = rooms.find((r) => r.n === room)!;

  const who = (i: number) => people[i % Math.max(1, people.length)]?.v.id ?? "";
  const lines = script(who);
  const plan = useMemo(
    () =>
      allPlans(plans, now).find(
        (p) => p.hostId !== "me" && planStatus(p, now) === "upcoming",
      ),
    [plans, now],
  );
  const cabHost = who(1);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setMine((m) => [...m, t]);
    setText("");
  };

  if (left)
    return (
      <Sheet label="Trip room" onClose={onClose}>
        <p className="kicker mb-2">Trip room · {place}</p>
        <h2 className="display pr-10 text-[1.8rem] leading-none">
          You left Room {room}.
        </h2>
        <p className="mt-3 text-sm text-ink2">
          No hard feelings. Your trip is still on, you just aren&apos;t in a
          room.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={() => setLeft(false)}>
            Rejoin Room {room}
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              setLeft(false);
              setView("switch");
            }}
          >
            Pick another room
          </button>
        </div>
      </Sheet>
    );

  return (
    <Sheet label="Trip room" onClose={onClose}>
      <p className="kicker mb-2">
        Trip room · {place} · {short(from)} to {short(to)}
      </p>
      <h2 className="display pr-10 text-[1.8rem] leading-none">Room {room}</h2>
      <p className="mt-2 text-sm text-ink2">
        {here.count} of {CAP} here · room {room} of {rooms.length} for {place}
      </p>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Room">
        {(
          [
            ["chat", "Chat"],
            ["members", `People (${here.count})`],
            ["switch", "Switch room"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            className={`min-h-11 border px-3 text-sm ${view === id ? "border-ink bg-ink text-ivory" : "border-line2 text-ink"}`}
            onClick={() => setView(id)}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          className="link ml-auto min-h-11 text-sm"
          onClick={() => setView("leave")}
        >
          Leave
        </button>
      </div>

      <p
        className="mt-3 border-l-4 border-brand bg-surface px-3 py-2 text-sm text-ink"
        role="status"
      >
        {lastDay
          ? "Your trip ends today. You'll leave the room tonight. Safe travels, and take the momo place's number."
          : `Your seat lasts until ${short(to)}, your last day. Change your dates and it moves with them.`}
      </p>

      {view === "chat" && (
        <>
          <ol
            className="mt-4 flex max-h-[44svh] flex-col gap-2 overflow-y-auto border-t border-line pt-3"
            aria-label="Room chat"
          >
            {lines.map((l, i) => {
              if (l.kind === "day")
                return (
                  <li key={i} className="py-1 text-center text-xs text-muted">
                    {l.label}
                  </li>
                );
              if (l.kind === "joined")
                return (
                  <li
                    key={i}
                    className="flex items-center gap-2 py-1 text-xs text-ink2"
                  >
                    <span className="h-px flex-1 bg-line2" />
                    You joined. You can read back 7 days, nothing older.
                    <span className="h-px flex-1 bg-line2" />
                  </li>
                );
              if (l.kind === "cab")
                return (
                  <li
                    key={i}
                    className="self-start border border-line2 bg-canvas p-3 text-sm"
                    style={{ maxWidth: "85%" }}
                  >
                    <p className="kicker">Cab split</p>
                    <p className="mt-1 font-medium">
                      Bus stand to Old Manali, 6:30 AM
                    </p>
                    <p className="text-ink2">
                      {nameOf(cabHost)} + {cabIn ? "3" : "2"} · ₹
                      {cabIn ? 150 : 200} each
                    </p>
                    <button
                      type="button"
                      className={`mt-2 ${cabIn ? "btn-ghost" : "btn"}`}
                      onClick={() => {
                        setCabIn(!cabIn);
                        if (!cabIn)
                          toast("You're in the cab. Cheaper already.");
                      }}
                    >
                      {cabIn ? "Out" : "I'm in"}
                    </button>
                  </li>
                );
              if (l.kind === "plan")
                return plan ? (
                  <li
                    key={i}
                    className="self-start border border-line2 bg-canvas p-3 text-sm"
                    style={{ maxWidth: "85%" }}
                  >
                    <p className="kicker">Plan</p>
                    <p className="mt-1 font-medium">{plan.title}</p>
                    <p className="text-ink2">
                      {whenLabel(plan.startsAt, now)} · {placeLabel(plan)}
                    </p>
                    {isIn(plans, plan) ? (
                      <p className="mt-2 text-sm text-ink2">You&apos;re in.</p>
                    ) : (
                      <button
                        type="button"
                        className="btn mt-2"
                        onClick={() => join(plan)}
                      >
                        Join
                      </button>
                    )}
                  </li>
                ) : null;
              return (
                <li key={i} className="flex flex-col items-start">
                  <span className="mb-0.5 text-xs text-muted">
                    {nameOf(l.from)}
                  </span>
                  <span className="max-w-[80%] rounded-[3px] bg-sand px-3.5 py-2 text-sm text-ink">
                    {l.text}
                  </span>
                </li>
              );
            })}
            {mine.map((t, i) => (
              <li key={`me-${i}`} className="flex flex-col items-end">
                <span className="max-w-[80%] rounded-[3px] bg-brand px-3.5 py-2 text-sm text-on-cta">
                  {t}
                </span>
              </li>
            ))}
          </ol>
          <form onSubmit={send} className="mt-3 flex gap-2">
            <label className="flex-1">
              <span className="sr-only">Message Room {room}</span>
              <input
                className="field"
                value={text}
                maxLength={1000}
                placeholder="Say hi to the room"
                onChange={(e) => setText(e.target.value)}
              />
            </label>
            <button type="submit" className="btn" disabled={!text.trim()}>
              Send
            </button>
          </form>
        </>
      )}

      {view === "members" && (
        <ul
          className="mt-4 max-h-[50svh] divide-y divide-line overflow-y-auto border-t border-line"
          aria-label="People in this room"
        >
          <li className="flex items-center gap-3 py-2 text-sm">
            <Avatar name="You" size={32} />
            <span className="flex-1 font-medium">You</span>
            <span className="text-ink2">
              {short(from)} to {short(to)} · {stage(from, to, today)}
            </span>
          </li>
          {people.map(({ v, stay }) => {
            if (stay.kind !== "visiting") return null;
            return (
              <li key={v.id} className="flex items-center gap-3 py-2 text-sm">
                <Avatar name={v.name} src={v.photoUrl} size={32} />
                <span className="flex-1">{firstName(v)}</span>
                <span className="text-ink2">
                  {short(stay.from)} to {short(stay.to)} ·{" "}
                  {stage(stay.from, stay.to, today)}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {view === "switch" && (
        <ul
          className="mt-4 flex flex-col gap-2"
          aria-label={`Rooms for ${place}`}
        >
          {rooms.map((r) => {
            const full = r.count >= CAP && r.n !== room;
            return (
              <li
                key={r.n}
                className="flex items-center gap-3 border border-line2 p-3 text-sm"
              >
                <span className="flex-1">
                  <b>Room {r.n}</b> · {r.count} of {CAP}
                  {r.n === room ? " · you're here" : full ? " · full" : ""}
                </span>
                {r.n !== room && (
                  <button
                    type="button"
                    className="btn-ghost"
                    disabled={full}
                    onClick={() => {
                      setRoom(r.n);
                      setView("chat");
                      toast(
                        `Moved to Room ${r.n}. Switch again whenever you like.`,
                      );
                    }}
                  >
                    {full ? "Full" : "Switch"}
                  </button>
                )}
              </li>
            );
          })}
          <li className="text-xs text-muted">
            Same place, same dates, different crowd. Switch as often as you
            like.
          </li>
        </ul>
      )}

      {view === "leave" && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="text-sm">
            Leave Room {room}? Everyone sees you go, and you can come back any
            time.
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn" onClick={() => setLeft(true)}>
              Leave room
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setView("chat")}
            >
              Stay
            </button>
          </div>
        </div>
      )}

      <div className="mt-3 flex justify-between gap-3 text-xs text-muted">
        <span>Everyone in a room shows in its people list.</span>
        <button
          type="button"
          className="link text-xs"
          onClick={() => setLastDay(!lastDay)}
        >
          {lastDay ? "Back to today" : "Preview your last day"}
        </button>
      </div>
    </Sheet>
  );
}
