"use client";

import { useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/ui";
import { openPost } from "@/components/PostButton";
import { useNow } from "@/features/live/live";
import { firstName, viberById } from "@/lib/demo/people";
import { allPlans, isIn, kindLabel, peopleIn, placeLabel, planStatus, spotsLeft, usePlansState, whenLabel, type Plan } from "@/lib/demo/plans";
import { areas, type AreaId } from "@/lib/taxonomy";
import { storyLine, storyPoster } from "./daily";
import { useJoin } from "./Today";
import l from "./layouts.module.css";

/**
 * Three chapter layouts to compare (ARPIT, 2026-12-20: "give me the demo of each before landing on a
 * decision"), all on the Quick plans chapter with the same sample plans: an app feed with swipe rails,
 * a bento grid, and a magazine spread. Only a demo; no chapter changes until ARPIT picks.
 */
type Style = "feed" | "bento" | "magazine";
const styles: { id: Style; label: string; like: string }[] = [
  { id: "feed", label: "App feed", like: "Like Instagram Explore or Airbnb: a big card, then rails you swipe sideways." },
  { id: "bento", label: "Bento grid", like: "Like Apple's feature pages: tiles of mixed sizes, everything at once." },
  { id: "magazine", label: "Magazine", like: "Like an editorial issue: one big story, a side column, then sections." },
];

const soon = (p: Plan, now: number) => {
  if (planStatus(p, now) === "now") return "Now";
  const mins = Math.max(0, Math.round((p.startsAt - now) / 60_000));
  return mins < 60 ? `In ${mins} min` : mins < 24 * 60 ? `In ${Math.floor(mins / 60)} h` : whenLabel(p.startsAt, now);
};

function useData(now: number) {
  const ps = usePlansState();
  return useMemo(() => {
    const all = allPlans(ps, now).filter((p) => planStatus(p, now) !== "ended");
    const open = all.filter((p) => p.hostId !== "me" && !isIn(ps, p)).sort((a, b) => a.startsAt - b.startsAt);
    const mine = all.filter((p) => isIn(ps, p)).sort((a, b) => a.startsAt - b.startsAt);
    const byArea: Partial<Record<AreaId, number>> = {};
    open.forEach((p) => (byArea[p.area] = (byArea[p.area] ?? 0) + 1));
    return { ps, open, mine, byArea, hero: open[0] };
  }, [ps, now]);
}

export function LayoutDemos() {
  const [style, setStyle] = useState<Style>("feed");
  const now = useNow();
  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1);
      if (h === "feed" || h === "bento" || h === "magazine") setStyle(h);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const pick = (s: Style) => {
    setStyle(s);
    history.replaceState(null, "", `#${s}`);
  };
  return (
    <div className={l.page}>
      <div className={l.switch} role="tablist" aria-label="Layout">
        {styles.map((s) => (
          <button key={s.id} type="button" role="tab" aria-selected={style === s.id} className={l.tab} onClick={() => pick(s.id)}>
            {s.label}
          </button>
        ))}
      </div>
      <p className={l.like}>{styles.find((s) => s.id === style)!.like} Same chapter, same plans: Quick plans.</p>
      {now ? style === "feed" ? <Feed now={now} /> : style === "bento" ? <Bento now={now} /> : <Magazine now={now} /> : <div className={l.wait} />}
    </div>
  );
}

function Faces({ p }: { p: Plan }) {
  return (
    <span className={l.faces}>
      {[p.hostId, ...p.goingIds].slice(0, 4).map((id) => (
        <Avatar key={id} name={viberById[id]?.name ?? "Viber"} src={viberById[id]?.photoUrl} size={24} />
      ))}
    </span>
  );
}

function JoinBtn({ p, small = false }: { p: Plan; small?: boolean }) {
  const ps = usePlansState();
  const join = useJoin();
  if (isIn(ps, p)) return <span className={l.in}>You&apos;re in</span>;
  return (
    <button type="button" className={`btn ${small ? "btn-sm" : ""}`} onClick={() => join(p)}>
      Join
    </button>
  );
}

/* ---------- A. app feed with swipe rails ---------- */

function Feed({ now }: { now: number }) {
  const { open, mine, byArea, hero, ps } = useData(now);
  return (
    <div className={l.feed}>
      {hero && (
        <article className={l.hero}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={storyPoster[hero.kind]} alt="" />
          <div className={l.heroText}>
            <span className={l.pill}>Next up · {soon(hero, now)}</span>
            <h3>{hero.title}</h3>
            <p>{storyLine[hero.kind]}</p>
            <div className={l.row}>
              <Faces p={hero} />
              <span>{peopleIn(ps, hero)} going</span>
              <JoinBtn p={hero} />
            </div>
          </div>
        </article>
      )}
      <Rail title="Starting soon">
        {open.slice(1, 8).map((p) => (
          <article key={p.id} className={l.railCard}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={storyPoster[p.kind]} alt="" />
            <small>{soon(p, now)} · {kindLabel(p.kind)}</small>
            <b>{p.title}</b>
            <div className={l.row}>
              <Faces p={p} />
              <JoinBtn p={p} small />
            </div>
          </article>
        ))}
      </Rail>
      <Rail title="Your plans">
        {mine.length ? (
          mine.map((p) => (
            <article key={p.id} className={`${l.railCard} ${l.mini}`}>
              <small>{soon(p, now)}</small>
              <b>{p.title}</b>
              <span>Chat →</span>
            </article>
          ))
        ) : (
          <button type="button" className={`${l.railCard} ${l.mini} ${l.ghost}`} onClick={openPost}>
            <b>Nothing yet.</b>
            <span>Host one in 20 seconds →</span>
          </button>
        )}
      </Rail>
      <Rail title="By area">
        {(Object.keys(areas) as AreaId[]).map((a) => (
          <span key={a} className={l.areaPill}>
            {areas[a].label}
            <b>{byArea[a] ?? 0}</b>
          </span>
        ))}
      </Rail>
      <button type="button" className={`btn ${l.fab}`} onClick={openPost}>
        + New plan
      </button>
    </div>
  );
}

function Rail({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={l.rail} aria-label={title}>
      <h4>{title}</h4>
      <div className={l.track} tabIndex={0}>
        {children}
      </div>
    </section>
  );
}

/* ---------- B. bento grid ---------- */

function Bento({ now }: { now: number }) {
  const { open, mine, byArea, hero, ps } = useData(now);
  const hot = (Object.entries(byArea) as [AreaId, number][]).sort((a, b) => b[1] - a[1])[0];
  return (
    <div className={l.bento}>
      {hero && (
        <article className={`${l.cell} ${l.big} ${l.photo}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={storyPoster[hero.kind]} alt="" />
          <div className={l.heroText}>
            <span className={l.pill}>{soon(hero, now)}</span>
            <h3>{hero.title}</h3>
            <div className={l.row}>
              <Faces p={hero} />
              <JoinBtn p={hero} />
            </div>
          </div>
        </article>
      )}
      <button type="button" className={`${l.cell} ${l.amber}`} onClick={openPost}>
        <b className={l.num}>+</b>
        <span>New plan. About 20 seconds.</span>
      </button>
      <article className={`${l.cell} ${l.dark}`}>
        <b className={l.num}>{open.length}</b>
        <span>plans you can still join</span>
      </article>
      <article className={`${l.cell} ${l.wide}`}>
        <small>Your plans</small>
        {mine.length ? (
          mine.slice(0, 2).map((p) => (
            <p key={p.id} className={l.line}>
              <b>{p.title}</b> · {soon(p, now)}
            </p>
          ))
        ) : (
          <p className={l.line}>Nothing yet. Your calendar is suspiciously free.</p>
        )}
      </article>
      <article className={`${l.cell} ${l.mist}`}>
        <small>Buzzing</small>
        <b className={l.mid}>{hot ? areas[hot[0]].label : "Nowhere"}</b>
        <span>{hot ? `${hot[1]} plans` : "Quiet day"}</span>
      </article>
      {open.slice(1, 5).map((p, i) => (
        <article key={p.id} className={`${l.cell} ${i === 0 ? l.tall : ""} ${l.photo}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={storyPoster[p.kind]} alt="" />
          <div className={l.heroText}>
            <small>{soon(p, now)}</small>
            <b>{p.title}</b>
            <JoinBtn p={p} small />
          </div>
        </article>
      ))}
      <article className={`${l.cell} ${l.wide} ${l.mist}`}>
        <small>Spots left</small>
        <div className={l.bars}>
          {open.slice(0, 4).map((p) => (
            <div key={p.id}>
              <span>{p.title}</span>
              <i style={{ width: `${(spotsLeft(ps, p) / p.spots) * 100}%` }} />
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}

/* ---------- C. magazine spread ---------- */

function Magazine({ now }: { now: number }) {
  const { open, mine, byArea, hero, ps } = useData(now);
  const host = hero ? viberById[hero.hostId] : undefined;
  return (
    <div className={l.mag}>
      {hero && (
        <article className={l.feature}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={storyPoster[hero.kind]} alt="" />
          <div className={l.featureText}>
            <small>Tonight&apos;s feature · {soon(hero, now)}</small>
            <h3>{hero.title}</h3>
            <blockquote>&ldquo;{storyLine[hero.kind]}&rdquo;</blockquote>
            <p>
              Hosted by {host ? firstName(host) : "a Viber"} at {hero.spot}, {placeLabel(hero)}. {peopleIn(ps, hero)} going, {spotsLeft(ps, hero)} spots left.
            </p>
            <JoinBtn p={hero} />
          </div>
        </article>
      )}
      <aside className={l.side}>
        <h4>Also on</h4>
        <ol>
          {open.slice(1, 6).map((p, i) => (
            <li key={p.id}>
              <span className={l.n}>{i + 1}</span>
              <span>
                <b>{p.title}</b>
                <small>{soon(p, now)} · {placeLabel(p)}</small>
              </span>
            </li>
          ))}
        </ol>
      </aside>
      <div className={l.cols}>
        <section>
          <h4>Your plans</h4>
          {mine.length ? mine.map((p) => <p key={p.id}><b>{p.title}</b><br />{soon(p, now)}</p>) : <p>Nothing yet. Go on, host one.</p>}
        </section>
        <section>
          <h4>Near you</h4>
          {(Object.entries(byArea) as [AreaId, number][]).slice(0, 4).map(([a, n]) => (
            <p key={a}>
              <b>{areas[a].label}</b> · {n} plans
            </p>
          ))}
        </section>
        <section>
          <h4>Host one</h4>
          <p>A café at four, a sunset at six. Post it and Vibers nearby say yes.</p>
          <button type="button" className="btn btn-sm" onClick={openPost}>
            + New plan
          </button>
        </section>
      </div>
    </div>
  );
}
