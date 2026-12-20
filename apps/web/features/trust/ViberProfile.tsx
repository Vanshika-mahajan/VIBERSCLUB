"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar, Cover, SampleBadge, toast } from "@/components/ui";
import { overlapDays, rangeLabel, stayOf } from "@/lib/demo/dates";
import { genderOf, starterFor, useJourney } from "@/lib/demo/journey";
import { firstName, viberById } from "@/lib/demo/people";
import { allPlans, planStatus, usePlansState, whenLabel } from "@/lib/demo/plans";
import { extrasOf } from "@/lib/demo/profiles";
import { actions, useDemo } from "@/lib/demo/store";
import { joinRule, joinRuleText } from "@/lib/demo/trust";
import { useToday } from "@/lib/demo/useToday";
import { areas, interestById, intents } from "@/lib/taxonomy";
import { ProfileOpening } from "@/features/phone/ProfileOpening";
import { VerifiedBadge } from "./bits";
import { FlagSheet } from "./FlagSheet";
import { sampleCertificate, TrustCertificate } from "./TrustCertificate";
import { useMyRange } from "./useMyRange";

const H = ({ children }: { children: React.ReactNode }) => <h2 className="mb-3 border-t border-ink pt-3 kicker">{children}</h2>;

/**
 * A Viber's full profile (/vibers/[id]): photos, who they are, when they are in Manali, their
 * vibe, the trust certificate, plans they host and have done, places they stayed at, what Vibers said
 * after a plan, and the first small step. Flags stay off the profile until one is red.
 */
export function ViberProfile({ id }: { id: string }) {
  const v = viberById[id];
  const today = useToday();
  const mine = useMyRange();
  const me = useDemo((s) => s.me);
  const blocked = useDemo((s) => s.blocked);
  const connection = useDemo((s) => s.connections[id]);
  const journey = useJourney();
  const sent = journey.starters[id];
  const plansState = usePlansState();
  // the opening shows the first photo, so the big one below starts on the next (no picture twice in a row)
  const [photo, setPhoto] = useState(1);
  const [flagging, setFlagging] = useState(false);
  const x = useMemo(() => (v ? extrasOf(v) : null), [v]);

  if (!v || !x || blocked.includes(id)) {
    return (
      <div>
        <h1 className="display text-3xl">Profile not found</h1>
        <p className="mt-2 text-muted">
          They may have left the club. <Link href="/home#vibers-like-you" className="link">Back to Vibers like you</Link>
        </p>
      </div>
    );
  }

  const name = firstName(v);
  const g = genderOf(id);
  const rule = joinRule(g);
  const stay = today ? stayOf(v, today) : null;
  const overlap = stay && mine ? (stay.kind === "local" ? overlapDays(mine, mine) : overlapDays(mine, stay)) : 0;
  const shared = v.interests.filter((i) => me.interests.includes(i));
  const starter = stay && mine ? starterFor(v, stay, mine, shared) : null;
  const hosting = today ? allPlans(plansState, today.getTime()).filter((p) => p.hostId === id && planStatus(p, today.getTime()) !== "ended") : [];

  return (
    <div>
      <Link href="/home#vibers-like-you" className="link mb-6 inline-flex text-sm">
        ← Back to Vibers like you
      </Link>

      {/* opens like the quick sheet (ARPIT, 2026-12-21); everything that was here follows unchanged */}
      <ProfileOpening
        cover={v.photoUrl?.replace(/w=\d+/, "w=1600")}
        name={v.name}
        age={x.age}
        line={v.role}
        tags={v.interests.slice(0, 4).map((i) => interestById[i]?.label ?? i)}
        stamp={[`Been on ${x.pastPlans.length} ${x.pastPlans.length === 1 ? "plan" : "plans"}, all went fine`, `Vouched for by ${x.vouches.length} Vibers`]}
      />

      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-12">
        {/* photos */}
        <div>
          <Cover src={x.photos[photo]?.replace(/w=\d+/, "w=1100")} className="aspect-[4/5] w-full">
            {v.sample && (
              <span className="absolute top-3 left-3">
                <SampleBadge />
              </span>
            )}
          </Cover>
          <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label="Photos">
            {x.photos.map((p, i) => (
              <button key={p + i} type="button" className={`block border-2 ${i === photo ? "border-ink" : "border-transparent"}`} onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1} of ${x.photos.length}`} aria-pressed={i === photo}>
                <Cover src={p} className="aspect-square w-full" />
              </button>
            ))}
          </div>
        </div>

        {/* who they are */}
        <div className="min-w-0">
          <p className="text-sm text-muted">
            {v.status === "local" ? "Local" : "Visiting"} · {areas[v.area].label} (general area)
          </p>
          <h2 className="display mt-1 text-[2.6rem] leading-[0.92] md:text-[3.6rem]">
            {v.name}, {x.age}
          </h2>
          <p className="mt-2 text-lg text-ink2">{v.role}</p>
          <p className="mt-1 text-sm text-ink2">Speaks {x.languages.join(", ")}</p>

          <div className="mt-5 border-y border-ink py-4">
            <p className="font-semibold">
              {stay?.kind === "local" ? "Lives in Manali" : stay ? `In Manali ${rangeLabel(stay)}` : " "}
            </p>
            {overlap > 0 && <p className="text-sm text-ink2">{stay?.kind === "local" ? "Around for your whole stay" : `${overlap} ${overlap === 1 ? "day" : "days"} with you`}</p>}
          </div>

          <div className="mt-5">
            {connection === "connected" ? (
              <Link href={`/chats?with=${id}`} className="btn">
                Message {name}
              </Link>
            ) : sent || connection === "requested" ? (
              <p role="status" className="border border-line2 p-3 text-sm text-ink2">
                <span className="font-semibold text-ink">Requested.</span> You can talk once {name} says yes. The chat will suggest a first message.
              </p>
            ) : connection === "incoming" ? (
              <button type="button" className="btn" onClick={() => actions.acceptConnection(id)}>
                Accept {name}&apos;s request
              </button>
            ) : starter ? (
              <>
                <button type="button" className="btn" aria-label={`Connect with ${name}`} onClick={() => actions.requestConnection(id)}>
                  Connect
                </button>
                <p className="mt-2 text-sm text-muted">Once {name} says yes, the chat suggests a first message.</p>
              </>
            ) : null}
          </div>

          <div className="mt-8">
            <H>Their vibe</H>
            <p className="text-[1.05rem]">{v.bio}</p>
          </div>

          <div className="mt-8">
            <H>Into</H>
            <p className="flex flex-wrap gap-1.5">
              {v.interests.map((i) => (
                <span key={i} className={`inline-flex h-7 items-center rounded-full px-2.5 text-sm ${shared.includes(i) ? "bg-sage text-ivory" : "bg-accent-wash text-sage-deep"}`}>
                  {interestById[i]?.label ?? i}
                  {shared.includes(i) && <span className="sr-only"> (you share this)</span>}
                </span>
              ))}
            </p>
            {shared.length > 0 && <p className="mt-2 text-xs text-muted">Dark tags are things you both like.</p>}
          </div>

          {v.intents.length > 0 && (
            <div className="mt-8">
              <H>Here for</H>
              <p>{v.intents.map((i) => intents[i].label).join(" · ")}</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-14 grid gap-10 md:grid-cols-[320px_minmax(0,1fr)] md:gap-12">
        <div>
          <TrustCertificate c={sampleCertificate(id, v.name)} />
        </div>

        <div className="min-w-0">
          <H>{g === "woman" ? "Her plans" : "His plans"}</H>
          <p className="mb-3 text-sm text-ink2">
            <strong className="text-ink">{joinRuleText[rule].short}.</strong> {joinRuleText[rule].long}
          </p>
          {hosting.length ? (
            <ul className="mb-6">
              {hosting.map((p) => (
                <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line py-2.5">
                  <span className="font-semibold">{p.title}</span>
                  <span className="text-sm text-muted">{today ? whenLabel(p.startsAt, today.getTime()) : ""}</span>
                </li>
              ))}
              <li className="border-t border-line pt-2.5">
                <Link href="/home#plans" className="link text-sm">
                  See it in Quick plans <span className="arrow" aria-hidden="true">→</span>
                </Link>
              </li>
            </ul>
          ) : (
            <p className="mb-6 text-sm text-muted">No plans up right now.</p>
          )}

          <H>Plans done</H>
          <ul className="mb-8">
            {x.pastPlans.map((p) => (
              <li key={p.title} className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line py-2.5">
                <span>{p.title}</span>
                <span className="text-sm text-muted">
                  {p.when} · {p.people} people
                </span>
              </li>
            ))}
          </ul>

          <H>{v.status === "local" ? "Places" : "Stayed at"}</H>
          {x.stayed.length ? (
            <ul className="mb-8">
              {x.stayed.map(({ property, how }) => (
                <li key={property.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-2.5">
                  <span>
                    {how === "runs" ? "Runs " : ""}
                    <span className="font-semibold">{property.name}</span> <span className="text-sm text-muted">· {property.kind}</span>
                  </span>
                  <VerifiedBadge verified={property.verified} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-8 text-sm text-muted">Lives here, so no stays to show.</p>
          )}

          <H>What Vibers say</H>
          <ul className="mb-8 grid gap-4">
            {Object.values(journey.reviews).flatMap((byViber) => (byViber[id] ? [byViber[id]] : [])).map((r) => (
              <li key={r.at} className="flex gap-3">
                <Avatar name="You" size={36} />
                <span>
                  <span className="block">
                    <span className="text-amber" aria-label={`${r.stars} of 5 stars`}>{"★".repeat(r.stars)}</span> “{r.text}”
                  </span>
                  <span className="block text-sm text-muted">You, as host of {r.eventTitle}</span>
                </span>
              </li>
            ))}
            {x.vouches.map((q) => {
              const from = viberById[q.fromId];
              return (
                <li key={q.fromId} className="flex gap-3">
                  <Avatar name={from?.name ?? "Viber"} src={from?.photoUrl} size={36} />
                  <span>
                    <span className="block">“{q.text}”</span>
                    <span className="block text-sm text-muted">
                      {from ? firstName(from) : "A Viber"}, after {q.plan}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="flex flex-wrap gap-4 border-t border-ink pt-4 text-sm">
            <button type="button" className="link" onClick={() => setFlagging(true)}>
              Raise a flag
            </button>
            <button
              type="button"
              className="link"
              onClick={() => {
                actions.block(id);
                toast(`${name} is blocked. They can't see you or message you.`);
              }}
            >
              Block {name}
            </button>
          </div>
        </div>
      </div>

      {flagging && <FlagSheet viberId={id} onClose={() => setFlagging(false)} />}
    </div>
  );
}
