"use client";

import { useState } from "react";
import { byId } from "./data";
import s from "./phone.module.css";

/**
 * Cards anyone can post in the trip's group chat (ARPIT, 2026-12-20: "it should give the user to
 * create a custom poll"). A count-me-in card is anything that needs a few people (a cab, a sunset,
 * a momo run): your own title, how many people, when, and an optional cost to split. A poll is your
 * own question with 2 to 6 answers. Sample data only; the API stores and syncs them later.
 */

export type Ask = {
  kind: "ask";
  id: string;
  by: string;
  title: string;
  need: number;
  when: string;
  cost: number;
  joined: number;
  mine: boolean;
};
export type Poll = {
  kind: "poll";
  id: string;
  by: string;
  q: string;
  options: string[];
  votes: number[];
  my: number | null;
};
export type Card = Ask | Poll;

const ideas = [
  "Split the cab from the bus stand",
  "Sunset at the cliff",
  "Momo run",
  "Snow day at Solang",
  "Laundry, anyone?",
];
const fmt = (t: string) => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
};

export function AskCard({ a, onToggle }: { a: Ask; onToggle: () => void }) {
  const inNow = a.joined + (a.mine ? 1 : 0);
  const full = inNow >= a.need;
  const each = a.cost ? Math.round(a.cost / a.need) : 0;
  return (
    <div className={s.task}>
      <small className={s.from}>
        {a.by === "me" ? "You asked" : `${byId(a.by).name} asked`}
      </small>
      <div className={s.row}>
        <b>{a.title}</b>
        <span className={s.k}>
          {full
            ? `${inNow} of ${a.need} in. Sorted.`
            : `${inNow} of ${a.need} in`}
        </span>
      </div>
      <div className={s.meter}>
        <i style={{ width: `${Math.min(100, (inNow / a.need) * 100)}%` }} />
      </div>
      <div className={s.row}>
        <span className={s.k}>
          {[a.when && fmt(a.when), each ? `About ₹${each} each` : ""]
            .filter(Boolean)
            .join(" · ") || "Whenever works"}
        </span>
        {a.by !== "me" && (
          <button
            type="button"
            className={s.btn2}
            aria-pressed={a.mine}
            disabled={full && !a.mine}
            onClick={onToggle}
          >
            {a.mine ? "You're in" : full ? "Full" : "Count me in"}
          </button>
        )}
      </div>
    </div>
  );
}

export function PollCard({
  p,
  onVote,
  onPlan,
}: {
  p: Poll;
  onVote: (i: number) => void;
  /** turn the leading answer into a count-me-in card (ARPIT's screens, 2026-12-24) */
  onPlan?: (leader: string) => void;
}) {
  const total = p.votes.reduce((x, y) => x + y, 0) + (p.my === null ? 0 : 1);
  const counts = p.options.map((_, i) => p.votes[i] + (p.my === i ? 1 : 0));
  const leader = p.options[counts.indexOf(Math.max(...counts))];
  return (
    <div className={s.task} role="group" aria-label={`Poll: ${p.q}`}>
      <small className={s.from}>
        {p.by === "me" ? "Your poll" : `${byId(p.by).name}'s poll`}
      </small>
      <b>{p.q}</b>
      <div className={s.pollList}>
        {p.options.map((o, i) => {
          const n = p.votes[i] + (p.my === i ? 1 : 0);
          const pct = total ? Math.round((n / total) * 100) : 0;
          return (
            <button
              key={o}
              type="button"
              className={s.pollOpt}
              aria-pressed={p.my === i}
              onClick={() => onVote(i)}
            >
              <i
                style={{ width: p.my === null ? 0 : `${pct}%` }}
                aria-hidden="true"
              />
              <span>{o}</span>
              {p.my !== null && <span className={s.k}>{pct}%</span>}
            </button>
          );
        })}
      </div>
      <span className={s.k}>
        {total} {total === 1 ? "vote" : "votes"}
        {p.my === null ? " · tap to vote" : " · tap again to change"}
      </span>
      {onPlan && p.my !== null && (
        <div className={s.row}>
          <span className={s.k}>Make it a plan? {leader} is ahead. Voting doesn&apos;t sign anyone up.</span>
          <button type="button" className={s.btn2} onClick={() => onPlan(leader)}>
            Make it a plan
          </button>
        </div>
      )}
    </div>
  );
}

/** the + panel: start a count-me-in card or a poll */
export function MakeCard({
  onPost,
  onClose,
}: {
  onPost: (c: Card) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"ask" | "poll">("ask");
  const [title, setTitle] = useState("");
  const [need, setNeed] = useState(4);
  const [when, setWhen] = useState("");
  const [cost, setCost] = useState("");
  const [q, setQ] = useState("");
  const [opts, setOpts] = useState(["", ""]);
  const [err, setErr] = useState("");
  const id = () => `c-${Math.random().toString(36).slice(2, 8)}`;

  const post = () => {
    if (tab === "ask") {
      if (!title.trim()) return setErr("Say what it is first.");
      onPost({
        kind: "ask",
        id: id(),
        by: "me",
        title: title.trim(),
        need,
        when,
        cost: Number(cost) || 0,
        joined: 1,
        mine: false,
      });
    } else {
      const answers = opts.map((o) => o.trim()).filter(Boolean);
      if (!q.trim()) return setErr("Ask something first.");
      if (answers.length < 2)
        return setErr("A poll needs at least two answers.");
      if (new Set(answers.map((a) => a.toLowerCase())).size !== answers.length)
        return setErr("Two answers say the same thing.");
      onPost({
        kind: "poll",
        id: id(),
        by: "me",
        q: q.trim(),
        options: answers,
        votes: answers.map(() => 0),
        my: null,
      });
    }
  };

  return (
    <div
      className={s.make}
      role="group"
      aria-label="Post something to the group"
    >
      <div className={s.makeTabs}>
        <button
          type="button"
          aria-pressed={tab === "ask"}
          onClick={() => (setTab("ask"), setErr(""))}
        >
          Count me in
        </button>
        <button
          type="button"
          aria-pressed={tab === "poll"}
          onClick={() => (setTab("poll"), setErr(""))}
        >
          Poll
        </button>
        <button type="button" className={s.linkBtn} onClick={onClose}>
          Cancel
        </button>
      </div>

      {tab === "ask" ? (
        <>
          <label className={s.makeField}>
            <span>What&apos;s the plan?</span>
            <input
              value={title}
              maxLength={80}
              placeholder="Anything that needs a few people"
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <div className={s.makeIdeas} aria-label="Ideas">
            {ideas.map((x) => (
              <button key={x} type="button" onClick={() => setTitle(x)}>
                {x}
              </button>
            ))}
          </div>
          <div className={s.makeRow}>
            <label className={s.makeField}>
              <span>People, you included</span>
              <span className={s.stepper}>
                <button
                  type="button"
                  aria-label="Fewer people"
                  disabled={need <= 2}
                  onClick={() => setNeed(need - 1)}
                >
                  −
                </button>
                <b aria-live="polite">{need}</b>
                <button
                  type="button"
                  aria-label="More people"
                  disabled={need >= 20}
                  onClick={() => setNeed(need + 1)}
                >
                  +
                </button>
              </span>
            </label>
            <label className={s.makeField}>
              <span>When (optional)</span>
              <input
                type="time"
                value={when}
                onChange={(e) => setWhen(e.target.value)}
              />
            </label>
          </div>
          <label className={s.makeField}>
            <span>Total cost to split, ₹ (optional)</span>
            <input
              inputMode="numeric"
              value={cost}
              placeholder="e.g. 1200"
              onChange={(e) =>
                setCost(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
            />
          </label>
        </>
      ) : (
        <>
          <label className={s.makeField}>
            <span>Your question</span>
            <input
              value={q}
              maxLength={100}
              placeholder="Sunset at the cliff or the café?"
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          {opts.map((o, i) => (
            <label key={i} className={s.makeField}>
              <span>Answer {i + 1}</span>
              <span className={s.optRow}>
                <input
                  value={o}
                  maxLength={50}
                  onChange={(e) =>
                    setOpts(opts.map((x, j) => (j === i ? e.target.value : x)))
                  }
                />
                {opts.length > 2 && (
                  <button
                    type="button"
                    className={s.linkBtn}
                    aria-label={`Remove answer ${i + 1}`}
                    onClick={() => setOpts(opts.filter((_, j) => j !== i))}
                  >
                    Remove
                  </button>
                )}
              </span>
            </label>
          ))}
          {opts.length < 6 && (
            <button
              type="button"
              className={s.linkBtn}
              onClick={() => setOpts([...opts, ""])}
            >
              Add an answer
            </button>
          )}
        </>
      )}

      {err && (
        <p className={s.makeErr} role="status">
          {err}
        </p>
      )}
      <button type="button" className={s.makePost} onClick={post}>
        Post to the group
      </button>
    </div>
  );
}
