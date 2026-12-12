"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PageHeader, toast } from "@/components/ui";
import type { DemoEvent } from "@/lib/demo/data";
import { actions } from "@/lib/demo/store";
import { eventVenues } from "@/lib/demo/journey";
import { areas, interestById } from "@/lib/taxonomy";
import { hashtag, interpret } from "@/features/discover/interpret";
import { isoDay, parseDay } from "@/lib/demo/dates";
import { useToday } from "@/lib/demo/useToday";
import { PHOTO_TYPES, shrinkPhotos } from "@/lib/demo/photos";
import { VibersConnectLink } from "./VibersConnect";
import { AGE_BANDS, ageLabel, customAgeError, type AgeRange } from "@/lib/demo/ages";

type Errors = Partial<Record<"title" | "meetingPoint" | "date" | "time" | "capacity" | "price" | "description" | "ages", string>>;

/**
 * Hashtags for an event, made from its description (ARPIT, 2026-12-09): interests the description
 * mentions (the same reader as Discover), plus any #tags the host typed. At most 5 interests.
 */
export function eventTags(description: string): { interests: string[]; tags: string[] } {
  const interests = interpret(description).interests.slice(0, 5);
  const known = new Set(interests.map((i) => hashtag(interestById[i]?.label ?? i).toLowerCase()));
  const tags = [...new Set((description.match(/#[\p{L}\p{N}_]{2,30}/gu) ?? []).map((t) => t))].filter((t) => !known.has(t.toLowerCase())).slice(0, 5);
  return { interests, tags };
}

/** the same rules the API will apply in M7 (title, a public meeting point, 2–50 people, price 0–50,000) */
/** days from `today` to an ISO date (yyyy-mm-dd), counted in calendar days */
export const daysUntil = (date: string, today: Date) => {
  const t = new Date(today);
  t.setHours(0, 0, 0, 0);
  return Math.round((parseDay(date).getTime() - t.getTime()) / 86_400_000);
};

export function validate(f: { title: string; meetingPoint: string; date: string; time: string; capacity: number; priceInr: number; description: string; ages?: AgeRange }, today: Date): Errors {
  const e: Errors = {};
  if (f.ages && !f.ages.label) {
    const bad = customAgeError(f.ages.min, f.ages.max);
    if (bad) e.ages = bad;
  }
  if (f.title.trim().length < 4) e.title = "Give it a title of at least 4 characters.";
  if (!eventVenues().some((v) => v.name === f.meetingPoint)) e.meetingPoint = "Pick a Vibers Connect verified property. Events happen only there.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) e.date = "Pick a date.";
  else if (daysUntil(f.date, today) < 0) e.date = "That date has passed. Pick today or later.";
  else if (daysUntil(f.date, today) > 180) e.date = "Pick a date within the next 6 months.";
  if (!/^\d{2}:\d{2}$/.test(f.time)) e.time = "Pick a start time.";
  if (!Number.isInteger(f.capacity) || f.capacity < 2 || f.capacity > 50) e.capacity = "Between 2 and 50 people.";
  if (!Number.isInteger(f.priceInr) || f.priceInr < 0 || f.priceInr > 50000) e.price = "From ₹0 (free) to ₹50,000.";
  if (f.description.trim().length < 20) e.description = "Describe the event in a sentence or two (at least 20 characters). We make its hashtags from this.";
  return e;
}

export function HostForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [meetingPoint, setMeetingPoint] = useState("");
  const today = useToday();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("17:00");
  const [capacity, setCapacity] = useState(8);
  const [paid, setPaid] = useState(false);
  const [priceInr, setPrice] = useState(0);
  const [description, setDescription] = useState("");
  // who it's for by age: open to everyone, one of the bands (by index), or a custom range (ARPIT, 2026-12-12)
  const [ageMode, setAgeMode] = useState<"open" | "custom" | number>("open");
  const [ageMin, setAgeMin] = useState(25);
  const [ageMax, setAgeMax] = useState(35);
  const ages: AgeRange | undefined = ageMode === "open" ? undefined : ageMode === "custom" ? { min: ageMin, max: ageMax } : AGE_BANDS[ageMode];
  const [photos, setPhotos] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const { urls, errors: bad } = await shrinkPhotos([...files].slice(0, 4 - photos.length), 1280);
    setBusy(false);
    setPhotos((p) => [...p, ...urls].slice(0, 4));
    if (bad.length) toast(bad[0]);
  };
  const [errors, setErrors] = useState<Errors>({});

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const now = new Date();
    const day = date || isoDay(new Date(now.getTime() + 86_400_000));
    const f = { title, meetingPoint, date: day, time, capacity, priceInr: paid ? priceInr : 0, description, ages };
    const e = validate(f, now);
    setErrors(e);
    if (Object.keys(e).length) return;
    const { interests: found, tags } = eventTags(description);
    const event: DemoEvent = {
      time,
      capacity,
      priceInr: f.priceInr,
      interests: found,
      ...(tags.length ? { tags } : {}),
      ...(photos.length ? { photoUrl: photos[0], photos } : {}),
      ...(ages ? { ages } : {}),
      id: `my-${Date.now().toString(36)}`,
      title: title.trim(),
      meetingPoint: meetingPoint.trim(),
      hostId: "me",
      area: eventVenues().find((v) => v.name === meetingPoint)!.area,
      dayOffset: daysUntil(day, now),
      durationHours: 2,
      goingIds: [],
      description: description.trim(),
      sample: false,
    };
    actions.host(event);
    toast("Your event is live. Vibers who match it will see it on Events.");
    router.push(`/events/${event.id}`);
  };

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`${k}-error`} className="mt-1 text-sm font-semibold text-danger">
        {errors[k]}
      </p>
    ) : null;
  const preview = eventTags(description);
  const minDay = today ? isoDay(today) : undefined;
  const shownDate = date || (today ? isoDay(new Date(today.getTime() + 86_400_000)) : "");

  return (
    <div className="max-w-2xl">
      <PageHeader kicker="Host" title="Host an event">
        Any Viber can host. Events happen only at Vibers Connect verified properties, all in Manali for now, so staff are there if anything goes wrong.
      </PageHeader>
      <form className="card space-y-5 p-5" onSubmit={submit} noValidate>
        <label className="block">
          <span className="font-bold">Title</span>
          <input className="field mt-1" value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={!!errors.title} aria-describedby="title-error" placeholder="Sunset walk to Lamadugh" />
          {err("title")}
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="font-bold">Venue</span>
            <select className="field mt-1" value={meetingPoint} onChange={(e) => setMeetingPoint(e.target.value)} aria-invalid={!!errors.meetingPoint} aria-describedby="meetingPoint-error">
              <option value="">Pick a verified property</option>
              {eventVenues().map((v) => (
                <option key={v.id} value={v.name}>
                  {v.name} · {v.kind}, {areas[v.area].label}
                </option>
              ))}
            </select>
            {err("meetingPoint")}
            <span className="mt-1 block text-xs text-muted">
              Your place isn&apos;t listed? <VibersConnectLink>List it on Vibers Connect</VibersConnectLink>
            </span>
          </label>
          <label className="block">
            <span className="font-bold">Date</span>
            <input type="date" className="field mt-1" value={shownDate} min={minDay} onChange={(e) => setDate(e.target.value)} aria-invalid={!!errors.date} aria-describedby="date-error" />
            {err("date")}
          </label>
          <label className="block">
            <span className="font-bold">Start time</span>
            <input type="time" className="field mt-1" value={time} onChange={(e) => setTime(e.target.value)} aria-invalid={!!errors.time} aria-describedby="time-error" />
            {err("time")}
          </label>
          <label className="block">
            <span className="font-bold">How many people</span>
            <input type="number" min={2} max={50} className="field mt-1" value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} aria-invalid={!!errors.capacity} aria-describedby="capacity-error" />
            {err("capacity")}
          </label>
          <fieldset>
            <legend className="font-bold">Price</legend>
            <div className="mt-1 flex gap-2">
              <button type="button" className="chip" aria-pressed={!paid} onClick={() => setPaid(false)}>
                Free
              </button>
              <button type="button" className="chip" aria-pressed={paid} onClick={() => setPaid(true)}>
                Paid
              </button>
            </div>
            {paid && (
              <label className="mt-2 block">
                <span className="text-sm text-muted">Price in ₹ (you collect it yourself)</span>
                <input type="number" min={0} className="field mt-1" value={priceInr} onChange={(e) => setPrice(Number(e.target.value))} aria-invalid={!!errors.price} aria-describedby="price-error" />
              </label>
            )}
            {err("price")}
          </fieldset>
        </div>
        <fieldset>
          <legend className="font-bold">Who&apos;s it for?</legend>
          <p className="mt-1 text-xs text-muted">Every Viber&apos;s age is checked with an ID, so only people in your range can join. Edge ages go up a band: 30 is in 30–40.</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Age group">
            <button type="button" className="chip" aria-pressed={ageMode === "open"} onClick={() => setAgeMode("open")}>
              Open to everyone
            </button>
            {AGE_BANDS.map((b, i) => (
              <button key={b.label} type="button" className="chip" aria-pressed={ageMode === i} onClick={() => setAgeMode(i)}>
                {b.label}
              </button>
            ))}
            <button type="button" className="chip" aria-pressed={ageMode === "custom"} onClick={() => setAgeMode("custom")}>
              Custom
            </button>
          </div>
          {ageMode === "custom" && (
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <label className="block w-28">
                <span className="text-sm text-muted">From age</span>
                <input type="number" min={18} max={99} className="field mt-1" value={ageMin} onChange={(e) => setAgeMin(Number(e.target.value))} aria-invalid={!!errors.ages} aria-describedby="ages-error" />
              </label>
              <label className="block w-28">
                <span className="text-sm text-muted">To age</span>
                <input type="number" min={18} max={99} className="field mt-1" value={ageMax} onChange={(e) => setAgeMax(Number(e.target.value))} aria-invalid={!!errors.ages} aria-describedby="ages-error" />
              </label>
            </div>
          )}
          {err("ages")}
          <p className="mt-2 text-sm text-ink2" aria-live="polite">
            {ages ? `Only Vibers aged ${ageLabel(ages)} see a Join button.` : "Any verified Viber, 18 and up, can join."}
          </p>
        </fieldset>
        <label className="block">
          <span className="font-bold">
            Description <span aria-hidden="true" className="text-danger">*</span>
            <span className="sr-only">(required)</span>
          </span>
          <textarea
            className="field mt-1 min-h-28"
            maxLength={600}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            aria-invalid={!!errors.description}
            aria-describedby="description-error description-help"
            placeholder="A slow sunrise walk to Jogini falls with chai at the top. Easy pace, good shoes. #sunrisecrew"
          />
          {err("description")}
          <span id="description-help" className="mt-1 block text-xs text-muted">
            We make the event&apos;s hashtags from what you write. You can add your own with #, if you like.
          </span>
        </label>
        {(preview.interests.length > 0 || preview.tags.length > 0) && (
          <div aria-live="polite">
            <p className="text-sm font-semibold">Hashtags for this event</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {preview.interests.map((i) => (
                <span key={i} className="inline-flex h-7 items-center rounded-full bg-accent-wash px-2.5 text-sm text-sage-deep">
                  {hashtag(interestById[i]?.label ?? i)}
                </span>
              ))}
              {preview.tags.map((t) => (
                <span key={t} className="inline-flex h-7 items-center rounded-full border border-line2 px-2.5 text-sm">
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}
        <fieldset>
          <legend className="font-bold">Photos (optional, up to 4)</legend>
          <p className="mt-1 text-xs text-muted">The first one is the cover on the Events tab.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {photos.map((src, i) => (
              <div key={i} className="relative h-24 w-24 overflow-hidden border border-line2 bg-sand">
                {/* eslint-disable-next-line @next/next/no-img-element -- a photo picked on this device */}
                <img src={src} alt={i === 0 ? "Cover photo" : `Photo ${i + 1}`} className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute bottom-0 left-0 bg-espresso px-1.5 text-[0.7rem] text-ivory">Cover</span>}
                <button type="button" className="absolute top-1 right-1 grid h-6 w-6 place-items-center bg-ivory text-sm leading-none" aria-label={`Remove photo ${i + 1}`} onClick={() => setPhotos((p) => p.filter((_, j) => j !== i))}>
                  ×
                </button>
              </div>
            ))}
            {photos.length < 4 && (
              <label className="grid h-24 w-24 cursor-pointer place-items-center border border-dashed border-ink text-center text-sm">
                <span>{busy ? "Adding…" : "+ Add photos"}</span>
                <input type="file" accept={PHOTO_TYPES} multiple className="sr-only" onChange={(e) => (addPhotos(e.target.files), (e.target.value = ""))} />
              </label>
            )}
          </div>
        </fieldset>
        <button type="submit" className="btn w-full sm:w-auto">
          Publish event
        </button>
      </form>
    </div>
  );
}
