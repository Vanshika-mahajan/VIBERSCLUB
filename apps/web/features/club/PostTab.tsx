"use client";

import { useMemo, useState } from "react";
import { interpret } from "@/features/discover/interpret";
import { discover } from "@/features/discover/rank";
import { places } from "@/lib/demo/data";
import { actions, lastChangeKept, useDemo } from "@/lib/demo/store";
import { PHOTO_TYPES, shrinkPhoto, PhotoError } from "@/lib/demo/photos";
import { firstName, vibers } from "@/lib/demo/people";
import { toast } from "@/components/ui";
import { PostCard } from "./Explore";
import { Icon, Photo } from "./shared";
import s from "./club.module.css";
import { playSound } from "@/lib/sound";

type Kind = "thread" | "photo";

/** tap one to start from it (ARPIT, 2026-12-09: the composer should feel interactive) */
const STARTERS = [
  { label: "Sunrise trek", text: "Sunrise trek to Lamadugh on Saturday, then pancakes in Old Manali. Anyone?" },
  { label: "Split a cab", text: "Reaching the Manali bus stand on Friday morning. Anyone want to split a cab to Old Manali? Up for a café or a short hike after." },
  { label: "Café to work from", text: "Looking for a quiet café with good wifi in Vashisht to work from this week." },
  { label: "Bonfire tonight", text: "Bonfire and guitar by the river tonight. Who's in?" },
  { label: "First time here", text: "First time in Manali, here for a week. Would love a local tip or two." },
];

const STEPS = ["Write what you're up to", "We read the keywords", "Your people show up"];

/**
 * Post: say what you're up to, as a thread (text) or a photo with a caption. The keywords in a post
 * (read the same way Discover reads a thought) find the Vibers who are into the same things, live
 * while you type.
 */
export function PostTab({
  onSeeCommunity,
  title = "Post your vibe",
}: {
  onSeeCommunity: () => void;
  title?: string;
}) {
  const mine = useDemo((st) => st.posts);
  const liked = useDemo((st) => st.liked);
  const blocked = useDemo((st) => st.blocked);
  const [text, setText] = useState("");
  const [placeId, setPlaceId] = useState("");
  const [kind, setKind] = useState<Kind>("thread");
  const [photo, setPhoto] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const pick = async (file?: File) => {
    if (!file) return;
    setPreparing(true);
    try {
      setPhoto(await shrinkPhoto(file));
    } catch (e) {
      toast(e instanceof PhotoError ? e.message : "That photo could not be added.");
    } finally {
      setPreparing(false);
    }
  };
  const ready = kind === "photo" ? !!photo : !!text.trim();

  // what to match on: the draft while typing, otherwise my latest post
  const source = text.trim() || mine[0]?.text || "";
  const reading = useMemo(() => {
    const place = places.find((p) => p.id === placeId);
    const t = interpret(source);
    return place && text.trim()
      ? { ...t, interests: [...new Set([...t.interests, ...place.interests])] }
      : t;
  }, [source, placeId, text]);
  const matches = useMemo(
    () =>
      reading.interests.length
        ? discover(
            reading,
            vibers.filter((v) => !blocked.includes(v.id)),
            5,
          ).matches.slice(0, 5)
        : [],
    [reading, blocked],
  );
  const chips = reading.chips.filter((c) => c.kind !== "not");

  return (
    <div className={`${s.postGrid} ${s.issue} ${s.postIssue}`}>
      <section
        aria-labelledby="post-title"
        style={{ display: "flex", flexDirection: "column", gap: 18 }}
      >
        <div>
          <h2 id="post-title" className={s.h2}>
            {title}
          </h2>
          <p className={`${s.muted} ${s.small}`} style={{ margin: "4px 0 0" }}>
            What are you up to, or looking for? We read the keywords and find
            your people.
          </p>
        </div>
        <ol className="flex flex-wrap gap-x-5 gap-y-2" aria-label="How posting works">
          {STEPS.map((t, i) => {
            const done = i === 0 ? !!text.trim() : i === 1 ? chips.length > 0 : matches.length > 0 && !!text.trim();
            return (
              <li key={t} className={`flex items-center gap-2 text-sm ${done ? "font-semibold text-ink" : "text-muted"}`}>
                <span className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold transition-colors ${done ? "bg-amber text-on-amber" : "border border-line2"}`}>
                  {done ? "✓" : i + 1}
                </span>
                {t}
              </li>
            );
          })}
        </ol>
        <form
          className={`${s.card} ${s.composer}`}
          onSubmit={(e) => {
            e.preventDefault();
            const p = actions.post(
              text,
              placeId || undefined,
              kind === "photo" ? (photo ?? undefined) : undefined,
            );
            if (!p) return;
            playSound("post");
            setText("");
            setPlaceId("");
            setPhoto(null);
            toast(
              !lastChangeKept()
                ? "Posted, but this browser is out of room: it will be gone after a reload."
                : matches.length
                  ? `Posted. ${matches.length} Vibers match it.`
                  : "Posted.",
            );
          }}
        >
          <div className={s.segment} role="group" aria-label="What to post">
            {(["thread", "photo"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={kind === k}
                onClick={() => setKind(k)}
              >
                {k === "thread" ? "Thread" : "Photo"}
              </button>
            ))}
          </div>
          {kind === "photo" && (
            <div className={s.photoPick}>
              {photo ? (
                <figure className={s.photoPreview}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a photo picked on this device */}
                  <img src={photo} alt="The photo you picked" />
                  <button
                    type="button"
                    className={s.ghost}
                    onClick={() => setPhoto(null)}
                  >
                    Change photo
                  </button>
                </figure>
              ) : (
                <label className={s.photoDrop}>
                  <Icon name="plus" size={22} />
                  <span>{preparing ? "Preparing the photo…" : "Choose a photo"}</span>
                  <input
                    type="file"
                    accept={PHOTO_TYPES}
                    className="sr-only"
                    aria-label="Choose a photo"
                    onChange={(e) => {
                      void pick(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>
          )}
          {kind === "thread" && (
            <div>
              <p className="mb-2 text-sm font-semibold">Start from an idea</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Start from an idea">
                {STARTERS.map((x) => (
                  <button key={x.label} type="button" className="chip transition-transform hover:-translate-y-0.5" aria-pressed={text === x.text} onClick={() => setText(x.text)}>
                    {x.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <label className="sr-only" htmlFor="post-text">
            {kind === "photo" ? "Caption" : "Your post"}
          </label>
          <textarea
            id="post-text"
            className={s.textarea}
            placeholder={
              kind === "photo"
                ? "Say something about it (optional)"
                : "Sunrise trek to Lamadugh on Saturday, then pancakes in Old Manali. Anyone?"
            }
            maxLength={1000}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <p className="-mt-2 text-right text-xs text-muted" aria-live="off">
            {text.length}/1000
          </p>
          <div className={s.keywords} aria-live="polite">
            {text.trim() && chips.length === 0 && (
              <p className={`${s.muted} ${s.small}`} style={{ margin: 0 }}>
                Mention a place, an activity or a plan, and the keywords appear
                here.
              </p>
            )}
            {chips.length > 0 && (
              <div
                className={s.chips}
                style={{ gap: 5 }}
                aria-label="Keywords we found"
              >
                {chips.map((c) => (
                  <span
                    key={`${c.kind}-${c.id}`}
                    className={`${s.tag} ${s.hashed}`}
                    data-tone={c.kind === "area" ? "clover" : undefined}
                    title={c.why}
                  >
                    #{c.label.replace(/\s+/g, "")}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className={s.row}>
            <select
              className={s.select}
              style={{ flex: 1, minWidth: 160 }}
              aria-label="Tag a place (optional)"
              value={placeId}
              onChange={(e) => setPlaceId(e.target.value)}
            >
              <option value="">Tag a place (optional)</option>
              {places.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="btn"
              disabled={!ready || preparing}
            >
              <Icon name="send" size={16} /> Post
            </button>
          </div>
        </form>

        <div>
          <h3 className={s.h3} style={{ marginBottom: 10 }}>
            Your posts
          </h3>
          {mine.length === 0 ? (
            <p className={`${s.empty} ${s.small}`} style={{ padding: 18 }}>
              Nothing yet. Your first post helps the club find people like you.
            </p>
          ) : (
            <ul
              className={s.mine}
              style={{ listStyle: "none", margin: 0, padding: 0 }}
            >
              {mine.map((p) => (
                <li key={p.id}>
                  <PostCard
                    post={p}
                    keys={interpret(p.text).interests}
                    onDelete={() => actions.deletePost(p.id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <aside aria-labelledby="matches-title" className={s.matches}>
        <h3 id="matches-title" className={s.h3}>
          {text.trim()
            ? "Vibers who match this post"
            : mine.length
              ? "Vibers who match your latest post"
              : "Vibers who'll match"}
        </h3>
        {matches.length === 0 ? (
          <div className={`${s.empty} ${s.small}`} style={{ padding: 18 }}>
            <div className="mb-3 flex justify-center -space-x-3" aria-hidden="true">
              {vibers.slice(0, 5).map((v, i) => (
                <span key={v.id} className="vc-ghost-face block h-12 w-12 overflow-hidden rounded-full border-2 border-ivory" style={{ animationDelay: `${i * 0.25}s` }}>
                  <Photo src={v.photoUrl} name={v.name} position={v.photoPosition} className="h-full w-full grayscale" />
                </span>
              ))}
            </div>
            {text.trim()
              ? "No Vibers match these words yet. Mention an activity, like a trek, a café or a bonfire."
              : "Start typing, or tap an idea. As soon as we spot a keyword, matching Vibers show up here."}
          </div>
        ) : (
          <>
            <ul
              className={s.mine}
              style={{ listStyle: "none", margin: 0, padding: 0 }}
            >
              {matches.map((m) => (
                <li
                  key={m.viber.id}
                  className={`${s.card} ${s.mini}`}
                  style={{ alignItems: "flex-start" }}
                >
                  <Photo
                    src={m.viber.photoUrl}
                    name={m.viber.name}
                    position={m.viber.photoPosition}
                    className={s.miniPhoto}
                  />
                  <div className={s.miniText}>
                    <p className={s.miniName}>{m.viber.name}</p>
                    <p className={`${s.small} ${s.why}`}>{m.reasons[0]}</p>
                    <div className={s.chips} style={{ gap: 4, marginTop: 6 }}>
                      {m.shared.slice(0, 3).map((l) => (
                        <span key={l} className={s.tag}>
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={s.round}
                    style={{ width: 38, height: 38, flex: "none" }}
                    aria-label={
                      liked.includes(m.viber.id)
                        ? `You liked ${m.viber.name}`
                        : `Like ${m.viber.name}`
                    }
                    aria-pressed={liked.includes(m.viber.id)}
                    data-kind={liked.includes(m.viber.id) ? "like" : undefined}
                    onClick={() => {
                      if (liked.includes(m.viber.id)) return;
                      playSound("connect");
                      const { mutual } = actions.like(m.viber.id);
                      toast(
                        mutual
                          ? `You and ${firstName(m.viber)} liked each other. Say hi in Chats.`
                          : `You liked ${firstName(m.viber)}.`,
                      );
                    }}
                  >
                    <Icon name="heart" size={16} />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className={s.ghost} onClick={onSeeCommunity}>
              Meet more in Community
            </button>
          </>
        )}
      </aside>
    </div>
  );
}
