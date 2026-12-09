"use client";

import { useState } from "react";
import { Avatar, toast } from "@/components/ui";
import type { DemoEvent } from "@/lib/demo/data";
import { journeyActions, useJourney, type HostReview } from "@/lib/demo/journey";
import { eventDate, firstName, viberById } from "@/lib/demo/people";

/** people to review in the demo when nobody joined your event (real events use who came) */
const SAMPLE_GUESTS = ["meera-kapoor", "lena-fischer", "tenzin"];

/**
 * After an event, its host reviews each Viber who came (ARPIT, 2026-12-09): stars and a line, which
 * go on that Viber's profile under "What Vibers say". Before the event ends the section says when it opens.
 */
export function HostReviews({ e, today }: { e: DemoEvent; today: Date }) {
  const reviews = useJourney().reviews[e.id] ?? {};
  const ends = eventDate(e, today).getTime() + e.durationHours * 3_600_000;
  const [preview, setPreview] = useState(false);
  const ended = ends < today.getTime() || preview;
  const guests = (e.goingIds.length ? e.goingIds : SAMPLE_GUESTS).filter((id) => viberById[id]);

  return (
    <section aria-labelledby="reviews-title" className="mt-8 border-t-2 border-ink pt-5">
      <h2 id="reviews-title" className="font-display text-[1.35rem] font-bold tracking-[-0.02em]">
        Review your Vibers
      </h2>
      {!ended ? (
        <div className="mt-2 text-sm text-ink2">
          <p>After the event ends, you can review each Viber who came. Reviews show on their profile and help others trust them.</p>
          <button type="button" className="link mt-2" onClick={() => setPreview(true)}>
            Demo: see it as after the event
          </button>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-ink2">How was each person? A few stars and one honest line. It goes on their profile.</p>
          <ul className="mt-4 grid gap-4">
            {guests.map((id) => (
              <GuestReview key={id} e={e} id={id} done={reviews[id]} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function GuestReview({ e, id, done }: { e: DemoEvent; id: string; done?: HostReview }) {
  const v = viberById[id];
  const [stars, setStars] = useState<HostReview["stars"]>(5);
  const [text, setText] = useState("");
  const name = firstName(v);
  return (
    <li className="border border-line2 p-3">
      <div className="flex items-center gap-3">
        <Avatar name={v.name} src={v.photoUrl} size={36} />
        <span className="font-semibold">{v.name}</span>
      </div>
      {done ? (
        <p className="mt-2 text-sm" role="status">
          <span aria-label={`${done.stars} of 5 stars`}>{"★".repeat(done.stars)}{"☆".repeat(5 - done.stars)}</span> “{done.text}”
        </p>
      ) : (
        <form
          className="mt-3 grid gap-2"
          onSubmit={(ev) => {
            ev.preventDefault();
            if (text.trim().length < 3) return toast(`Write one line about ${name}.`);
            journeyActions.review(e.id, id, { stars, text: text.trim(), at: Date.now(), eventTitle: e.title });
            toast(`Review saved. It shows on ${name}'s profile.`);
          }}
        >
          <div className="flex gap-1" role="radiogroup" aria-label={`Stars for ${name}`}>
            {([1, 2, 3, 4, 5] as const).map((n) => (
              <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} ${n === 1 ? "star" : "stars"}`} className={`text-2xl leading-none ${n <= stars ? "text-amber" : "text-muted"}`} onClick={() => setStars(n)}>
                {n <= stars ? "★" : "☆"}
              </button>
            ))}
          </div>
          <label>
            <span className="sr-only">Your review of {name}</span>
            <input className="field" value={text} maxLength={200} placeholder={`On time, kind, great company…`} onChange={(ev) => setText(ev.target.value)} />
          </label>
          <button type="submit" className="btn btn-sm w-fit">
            Save review
          </button>
        </form>
      )}
    </li>
  );
}
