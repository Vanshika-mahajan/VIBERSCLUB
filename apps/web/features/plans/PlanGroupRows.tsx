"use client";

import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui";
import { useNextDemo } from "@/features/daily/NextDemo";
import { viberById } from "@/lib/demo/people";
import { allPlans, chatFor, isIn, planActions, planStatus, usePlansState } from "@/lib/demo/plans";
import { useToday } from "@/lib/demo/useToday";
import { nameOf, PlanChat } from "./PlanChat";
import { Sheet } from "./Sheet";

/**
 * ARPIT (2026-12-24, demo first): "when i join any plan, the group chat should also be shown in chats".
 * Every plan you're in, still on or ended today, gets its own row in Chats, under the trip's group chat.
 */
export function PlanGroupRows() {
  const on = useNextDemo();
  const s = usePlansState();
  const today = useToday();
  const [openId, setOpenId] = useState<string | null>(null);
  // a page you leave stays mounted, so close the chat on the way out
  useEffect(() => () => setOpenId(null), []);
  if (!on || !today) return null;
  const now = today.getTime();
  const mine = allPlans(s, now, true)
    .filter((p) => isIn(s, p) && (planStatus(p, now) !== "ended" || now - p.startsAt < 86_400_000))
    .sort((a, b) => a.startsAt - b.startsAt);
  const open = mine.find((p) => p.id === openId);
  if (!mine.length) return null;
  return (
    <>
      <ul className="-mt-4 mb-4 border-b border-ink" aria-label="Your plans' group chats">
        {mine.map((p) => {
          const last = chatFor(s, p.id).at(-1);
          const host = viberById[p.hostId];
          return (
            <li key={p.id} className="border-t border-line">
              <button type="button" onClick={() => setOpenId(p.id)} className="flex w-full items-center gap-3 p-4 text-left hover:bg-sand">
                <Avatar name={host?.name ?? "You"} src={host?.photoUrl} size={48} />
                <span className="min-w-0 flex-1">
                  <b className="block truncate">{p.title}</b>
                  <small className="block truncate text-muted">{last ? `${nameOf(last.from)}: ${last.text}` : "Say hi, and what you'll be wearing."}</small>
                </span>
                <small className="text-muted">{planStatus(p, now) === "ended" ? "Ended" : "Plan"}</small>
              </button>
            </li>
          );
        })}
      </ul>
      {open && (
        <Sheet label={`Plan: ${open.title}`} onClose={() => setOpenId(null)}>
          <PlanChat
            plan={open}
            now={now}
            onLeave={() => {
              planActions.leave(open.id);
              setOpenId(null);
            }}
          />
        </Sheet>
      )}
    </>
  );
}
