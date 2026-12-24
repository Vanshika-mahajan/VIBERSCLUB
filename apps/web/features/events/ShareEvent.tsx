"use client";

import { useState } from "react";
import { Avatar, toast } from "@/components/ui";
import { Sheet } from "@/features/plans/Sheet";
import type { DemoEvent } from "@/lib/demo/data";
import { firstName, viberById } from "@/lib/demo/people";
import { actions, useDemo } from "@/lib/demo/store";

/**
 * Share an event with other Vibers (ARPIT, 2026-12-09). It goes into your chat with each person you
 * pick, so only people you are connected with can get it (messages are mutual-only). Copy link or the
 * phone's own share sheet reach anyone else.
 */
export function ShareEvent({ e }: { e: DemoEvent }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const connections = useDemo((s) => s.connections);
  const friends = Object.entries(connections)
    .filter(([, c]) => c === "connected")
    .map(([id]) => viberById[id])
    .filter(Boolean);
  const url = () => `${window.location.origin}/events/${e.id}`;

  const send = (id: string) => {
    const text = `${note.trim() ? `${note.trim()}\n` : ""}Come to ${e.title}? ${url()}`;
    if (actions.send(id, text)) {
      setSent((x) => [...x, id]);
      toast(`Sent to ${firstName(viberById[id])}.`);
    }
  };

  return (
    <>
      <button type="button" className="btn-ghost w-full" onClick={() => setOpen(true)} aria-haspopup="dialog">
        Share with a Viber
      </button>
      {open && (
        <Sheet label={`Share ${e.title}`} onClose={() => setOpen(false)}>
          <h3 className="display text-[1.8rem] leading-none">Share this event</h3>
          <p className="mt-2 text-sm text-ink2">{e.title}</p>
          <label className="mt-5 block">
            <span className="block text-sm font-semibold">Add a note (optional)</span>
            <input className="field mt-1" value={note} maxLength={200} placeholder="Thought you'd like this!" onChange={(ev) => setNote(ev.target.value)} />
          </label>
          <p className="mt-5 text-sm font-semibold">Send to</p>
          {friends.length === 0 ? (
            <p className="mt-2 text-sm text-muted">Connect with someone first. Events go into your chat with them.</p>
          ) : (
            <ul className="mt-2 grid gap-2">
              {friends.map((v) => (
                <li key={v.id} className="flex items-center justify-between gap-3 border border-line2 p-2">
                  <span className="inline-flex min-w-0 items-center gap-2 text-sm">
                    <Avatar name={v.name} src={v.photoUrl} size={32} />
                    <span className="truncate">{v.name}</span>
                  </span>
                  {sent.includes(v.id) ? (
                    <span className="text-sm font-semibold">Sent</span>
                  ) : (
                    <button type="button" className="btn btn-sm" onClick={() => send(v.id)} aria-label={`Send to ${firstName(v)}`}>
                      Send
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 flex flex-wrap gap-3 border-t border-line pt-4">
            <button
              type="button"
              className="btn-ghost btn-sm"
              onClick={() => {
                navigator.clipboard?.writeText(url()).then(
                  () => toast("Link copied."),
                  () => toast("Couldn't copy. The link is in the address bar."),
                );
              }}
            >
              Copy link
            </button>
            {typeof navigator !== "undefined" && "share" in navigator && (
              <button type="button" className="btn-ghost btn-sm" onClick={() => navigator.share({ title: e.title, url: url() }).catch(() => {})}>
                More ways to share
              </button>
            )}
          </div>
        </Sheet>
      )}
    </>
  );
}
