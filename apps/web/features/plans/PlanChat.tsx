"use client";

import { useState, type FormEvent } from "react";
import { Avatar } from "@/components/ui";
import { PlanPhoto, PlanTop } from "./GroupDay";
import { firstName, viberById } from "@/lib/demo/people";
import { AfterTogether } from "./StayInTouch";
import { chatFor, kindLabel, placeLabel, peopleIn, planActions, planStatus, whenLabel, type Plan, usePlansState } from "@/lib/demo/plans";

export const nameOf = (id: string) => (id === "me" ? "You" : viberById[id] ? firstName(viberById[id]) : "A Viber");

/** The plan's small group chat: only for the people in it, read only once the plan has ended. */
export function PlanChat({ plan, now, onLeave }: { plan: Plan; now: number; onLeave: () => void }) {
  const s = usePlansState();
  const [text, setText] = useState("");
  const status = planStatus(plan, now);
  const [after, setAfter] = useState(false);
  const messages = chatFor(s, plan.id);
  const people = ["me", plan.hostId, ...plan.goingIds].filter((x, i, a) => a.indexOf(x) === i);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (planActions.send(plan, text, Date.now())) setText("");
  };

  return (
    <div>
      <PlanPhoto plan={plan} />
      <p className="kicker mb-2">
        {kindLabel(plan.kind)} · {placeLabel(plan)}
      </p>
      <h2 className="display pr-10 text-[1.8rem] leading-none">{plan.title}</h2>
      <p className="mt-2 text-sm text-ink2">
        {whenLabel(plan.startsAt, now)} · meet at {plan.spot} · {peopleIn(s, plan)} of {plan.spots} in
      </p>
      <ul className="mt-3 flex flex-wrap gap-3" aria-label="People in this plan">
        {people.map((id) => (
          <li key={id} className="flex items-center gap-1.5 text-sm">
            <Avatar name={id === "me" ? "You" : viberById[id]?.name ?? "Viber"} src={viberById[id]?.photoUrl} size={28} />
            {nameOf(id)}
            {id === plan.hostId && <span className="text-xs text-muted">(made the plan)</span>}
          </li>
        ))}
      </ul>
      <PlanTop plan={plan} now={now} />

      <ol className="mt-5 flex max-h-[38svh] flex-col gap-2 overflow-y-auto border-t border-line pt-4" aria-label="Plan chat">
        {messages.map((m) => (
          <li key={m.id} className={`flex flex-col ${m.from === "me" ? "items-end" : "items-start"}`}>
            {m.from !== "me" && <span className="mb-0.5 text-xs text-muted">{nameOf(m.from)}</span>}
            <span className={`max-w-[80%] rounded-[3px] px-3.5 py-2 text-sm ${m.from === "me" ? "bg-brand text-on-cta" : "bg-sand text-ink"}`}>{m.text}</span>
          </li>
        ))}
        {messages.length === 0 && <li className="text-sm text-muted">Say hi, and what you&apos;ll be wearing.</li>}
      </ol>

      {/* after any plan: who you'd like to see again (ARPIT, 2026-12-24) */}
      {/* demo: see the after-plan flow before the plan has happened (ARPIT, 2026-12-24, "where is the demo") */}
      {status !== "ended" && !after && (
        <button type="button" className="link mt-4 text-sm" onClick={() => setAfter(true)}>
          Demo: see it as after the plan
        </button>
      )}
      {(status === "ended" || after) && <AfterTogether id={`plan-${plan.id}`} people={[plan.hostId, ...plan.goingIds]} title={plan.title} day={plan.startsAt} host={plan.hostId} />}
      {status === "ended" ? (
        <p className="mt-4 rounded-[3px] border border-line2 p-3 text-center text-sm text-muted" role="status">
          The plan has ended, so this chat is closed. It disappears tomorrow.
        </p>
      ) : (
        <form onSubmit={submit} className="mt-4 flex gap-2">
          <label className="flex-1">
            <span className="sr-only">Message the plan</span>
            <input className="field" value={text} maxLength={1000} placeholder="I'm in a red jacket…" onChange={(e) => setText(e.target.value)} />
          </label>
          <button type="submit" className="btn" disabled={!text.trim()}>Send</button>
        </form>
      )}
      <div className="mt-3 flex justify-between gap-3 text-xs text-muted">
        <span>Only people in this plan see this chat.</span>
        {plan.hostId !== "me" && status !== "ended" && (
          <button type="button" className="link text-xs" onClick={onLeave}>Leave plan</button>
        )}
      </div>
    </div>
  );
}
