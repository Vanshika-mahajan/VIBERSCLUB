"use client";

/* eslint-disable @next/next/no-img-element -- pictures cut from ARPIT's screens, small and fixed; a demo */

import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "./day.module.css";

/**
 * "A day in the club" (ARPIT, 2026-12-24: "include this and provide me a demo"): ARPIT's 14 pink and
 * mint screens as one clickable day. Where to? → who's in Manali → today → surprise me → open groups →
 * take a seat → pick a song → say hello → the group chat → find your group → vote → sunset walk →
 * the group photo → stay in touch. From ARPIT's amber set it also brings Ask Vibey, the boredom cure
 * (as Surprise me's second idea), Vibey's catch-up, the sunset poll and the plan Vibey drafts.
 * Pictures are cut from ARPIT's own screens (public/preview-day). Sample data only; /home is unchanged.
 */

type Screen =
  | "where"
  | "people"
  | "today"
  | "groups"
  | "seat"
  | "song"
  | "hello"
  | "chat"
  | "find"
  | "vote"
  | "walk"
  | "photo"
  | "touch";
type Sheet = null | "ask" | "surprise" | "draft" | "ticket" | "like";

const img = (n: string) => `/preview-day/${n}`;
const PEOPLE = {
  riya: { name: "Riya", like: "Live music", photo: img("riya.webp"), both: "You both picked live music and Old Manali cafés." },
  kabir: { name: "Kabir", like: "Sunsets", photo: img("kabir.webp"), both: "You both like sunsets and slow mornings." },
  tara: { name: "Tara", like: "Coffee", photo: img("tara.webp"), both: "You both like coffee and walking everywhere." },
} as const;
type Who = keyof typeof PEOPLE;

/** which tab of the bottom bar each screen belongs to */
const TAB: Record<Screen, "home" | "plans" | "vibers" | "chats" | null> = {
  where: null,
  people: null,
  today: "home",
  groups: "plans",
  seat: "plans",
  song: "plans",
  hello: "chats",
  chat: "chats",
  find: "chats",
  vote: "chats",
  walk: "plans",
  photo: "home",
  touch: "vibers",
};

const IDEAS = [
  {
    title: "Stargazing",
    pic: img("stargazing.webp"),
    when: "9 pm · Solang meadow",
    line: "Bring a jacket. The group has a spare blanket.",
    why: "You like quiet evenings outdoors.",
  },
  {
    title: "Open mic warm-up",
    pic: img("chai-music.webp"),
    when: "Tonight, 7:30 pm · Old Manali",
    line: "Can't sing? Perfect. Neither can they.",
    why: "You and Riya both picked live music.",
  },
];

export function DayOut() {
  const [trail, setTrail] = useState<Screen[]>(["where"]);
  const screen = trail.at(-1)!;
  const [sheet, setSheet] = useState<Sheet>(null);
  const [who, setWho] = useState<Who>("riya");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  const top = useRef<HTMLDivElement>(null);

  const go = (to: Screen) => {
    setSheet(null);
    setTrail((t) => [...t, to]);
  };
  const back = () => setTrail((t) => (t.length > 1 ? t.slice(0, -1) : t));
  const toast = (t: string) => setNote(t);
  useEffect(() => {
    top.current?.scrollTo({ top: 0 });
    scrollTo({ top: 0 });
  }, [screen]);
  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(""), 2600);
    return () => clearTimeout(id);
  }, [note]);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(null);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [sheet]);

  const dark = screen === "where" || screen === "people";
  const tab = TAB[screen];

  return (
    <div className={`${s.app} ${dark ? s.dark : ""}`} ref={top}>
      {screen === "where" && <Where go={go} openAsk={() => setSheet("ask")} />}
      {screen === "people" && (
        <People
          go={go}
          onPick={(w) => {
            setWho(w);
            setSheet("like");
          }}
        />
      )}
      {screen !== "where" && screen !== "people" && (
        <>
          {tab === "home" || tab === "chats" ? (
            screen === "chat" || screen === "today" ? (
              <TopLine onAsk={() => setSheet("ask")} />
            ) : null
          ) : null}
          {screen === "today" && <Today go={go} open={setSheet} />}
          {screen === "groups" && <Groups go={go} onTop={() => setSheet("ask")} />}
          {screen === "seat" && <Seat go={go} back={back} />}
          {screen === "song" && <Song go={go} back={back} />}
          {screen === "hello" && (
            <Hello
              back={back}
              onSend={(t) => {
                setSent((v) => [...v, t]);
                go("chat");
              }}
              skip={() => go("chat")}
            />
          )}
          {screen === "chat" && (
            <Chat
              go={go}
              sent={sent}
              onSend={(t) => setSent((v) => [...v, t])}
              open={setSheet}
            />
          )}
          {screen === "find" && <Find go={go} back={back} open={() => setSheet("ticket")} />}
          {screen === "vote" && <Vote go={go} back={back} />}
          {screen === "walk" && <Walk go={go} back={back} toast={toast} />}
          {screen === "photo" && <Photo go={go} back={back} toast={toast} />}
          {screen === "touch" && (
            <Touch
              back={back}
              done={(t) => {
                toast(t);
                setTrail(["today"]);
              }}
            />
          )}
          <Bar tab={tab} go={(t) => setTrail([t])} />
        </>
      )}

      {sheet === "ask" && <AskVibey close={() => setSheet(null)} go={go} />}
      {sheet === "surprise" && <Surprise close={() => setSheet(null)} go={go} toast={toast} />}
      {sheet === "draft" && <Draft close={() => setSheet(null)} toast={toast} />}
      {sheet === "ticket" && <Ticket close={() => setSheet(null)} />}
      {sheet === "like" && (
        <Modal title={PEOPLE[who].name} close={() => setSheet(null)}>
          <img className={s.likeFace} src={PEOPLE[who].photo} alt="" />
          <p className={s.body}>{PEOPLE[who].both}</p>
          <button type="button" className={s.btn} onClick={() => go("today")}>
            See {PEOPLE[who].name}&apos;s plans <Arrow />
          </button>
        </Modal>
      )}
      <p className={s.toast} role="status" aria-live="polite">
        {note}
      </p>
    </div>
  );
}

/* ---------- small parts ---------- */

function Arrow() {
  return (
    <svg className={s.ico} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
function Out() {
  return (
    <svg className={s.ico} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M6 14 14 6M7 6h7v7" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
function Vibey({ size = 40 }: { size?: number }) {
  return <img src={img("vibey.png")} alt="" width={size} height={size} className={s.vibey} />;
}
function Faces({ ids, size = 34 }: { ids: Who[]; size?: number }) {
  return (
    <span className={s.faces}>
      {ids.map((id) => (
        <img key={id} src={PEOPLE[id].photo} alt="" width={size} height={size} />
      ))}
    </span>
  );
}
function Logo() {
  return (
    <span className={s.logo}>
      <b>VIBERS</b> CLUB
    </span>
  );
}

function TopLine({ onAsk }: { onAsk: () => void }) {
  return (
    <header className={s.top}>
      <Logo />
      <span className={s.topBtns}>
        <button type="button" className={s.square} aria-label="Post a plan">
          +
        </button>
        <button type="button" className={s.round} aria-label="Ask Vibey" onClick={onAsk}>
          <svg viewBox="0 0 20 20" className={s.ico} aria-hidden="true">
            <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
            <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.7" />
          </svg>
        </button>
        <span className={`${s.round} ${s.bell}`} aria-label="2 new" role="img">
          <svg viewBox="0 0 20 20" className={s.ico} aria-hidden="true">
            <path d="M5 14V9a5 5 0 0 1 10 0v5l1.5 1.5h-13zM8 17.5h4" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          <i>2</i>
        </span>
        <img className={s.me} src={img("you.webp")} alt="You" width={40} height={40} />
      </span>
    </header>
  );
}

function SubTop({ title, back }: { title: string; back: () => void }) {
  return (
    <header className={s.subTop}>
      <button type="button" onClick={back} aria-label="Back">
        <svg viewBox="0 0 20 20" className={s.ico} aria-hidden="true">
          <path d="M16 10H4M9 5l-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </button>
      <h1>{title}</h1>
      <span aria-hidden="true">···</span>
    </header>
  );
}

function Bar({ tab, go }: { tab: (typeof TAB)[Screen]; go: (s: Screen) => void }) {
  const items: { id: NonNullable<(typeof TAB)[Screen]> | "events"; label: string; to: Screen }[] = [
    { id: "home", label: "Home", to: "today" },
    { id: "plans", label: "Plans", to: "groups" },
    { id: "events", label: "Events", to: "groups" },
    { id: "vibers", label: "Vibers", to: "touch" },
    { id: "chats", label: "Chats", to: "chat" },
  ];
  return (
    <nav className={s.bar} aria-label="Places in the club">
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          className={it.id === "events" ? s.events : undefined}
          aria-current={tab === it.id ? "page" : undefined}
          onClick={() => go(it.to)}
        >
          <BarIcon id={it.id} />
          <span>{it.label}</span>
          {it.id === "chats" && tab !== "chats" && <i className={s.dot}>2</i>}
        </button>
      ))}
    </nav>
  );
}
function BarIcon({ id }: { id: string }) {
  const p: Record<string, ReactNode> = {
    home: <path d="M4 10 10 4l6 6v6H4z" />,
    plans: <path d="M10 3c3 4 5 6 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 0-5 1-8z" />,
    events: <path d="M4 6h12v3a1.5 1.5 0 0 0 0 3v3H4v-3a1.5 1.5 0 0 0 0-3zM8 6v9M12 6v9" />,
    vibers: <path d="M7 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM2.5 16c0-3 2-4.5 4.5-4.5S11.5 13 11.5 16M13 4.5a2.5 2.5 0 0 1 0 4.5M14.5 11.5c1.8.4 3 1.8 3 4.5" />,
    chats: <path d="M10 3.5c4 0 7 2.6 7 6s-3 6-7 6c-1 0-2-.2-3-.5L3.5 16.5l1-3.2C3.6 12.2 3 10.9 3 9.5c0-3.4 3-6 7-6zM7 9.5h.01M10 9.5h.01M13 9.5h.01" />,
  };
  return (
    <svg viewBox="0 0 20 20" className={s.barIco} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
        {p[id]}
      </g>
    </svg>
  );
}

function Modal({ title, close, children, tone }: { title: string; close: () => void; children: ReactNode; tone?: "night" }) {
  return (
    <div className={s.scrim} onClick={close}>
      <div
        className={`${s.modal} ${tone === "night" ? s.night : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={s.modalHead}>
          <h2>{title}</h2>
          <button type="button" onClick={close} aria-label="Close" className={s.x}>
            ×
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}

/* ---------- 01 Where to? ---------- */

function Where({ go, openAsk }: { go: (s: Screen) => void; openAsk: () => void }) {
  const [q, setQ] = useState("I wanna explore Manali");
  return (
    <section className={s.where}>
      <img className={s.valley} src={img("night-valley.webp")} alt="" />
      <header className={s.darkTop}>
        <Logo />
        <button type="button" className={s.x} aria-label="Ask Vibey instead" onClick={openAsk}>
          ×
        </button>
      </header>
      <div className={s.whereMid}>
        <Vibey size={84} />
        <h1 className={s.bigQ}>Where to?</h1>
        <form
          className={s.search}
          onSubmit={(e) => {
            e.preventDefault();
            go("people");
          }}
        >
          <svg viewBox="0 0 20 20" className={s.ico} aria-hidden="true">
            <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
            <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.7" />
          </svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Where to?" />
          <button type="submit" aria-label="Go">
            <Arrow />
          </button>
        </form>
        <p className={s.soft}>Vibey will find people and plans for your trip.</p>
      </div>
      <button type="button" className={s.linkLight} onClick={() => go("today")}>
        See what&apos;s on today
      </button>
    </section>
  );
}

/* ---------- 02 Who's in Manali? ---------- */

function People({ go, onPick }: { go: (s: Screen) => void; onPick: (w: Who) => void }) {
  return (
    <section className={s.people}>
      <img className={s.valley} src={img("night-valley.webp")} alt="" />
      <header className={s.darkTop}>
        <Logo />
        <button type="button" className={s.x} aria-label="Skip" onClick={() => go("today")}>
          ×
        </button>
      </header>
      <p className={s.kicker}>Manali · 22–27 Dec</p>
      <h1 className={s.peopleQ}>Who&apos;s in Manali?</h1>
      <p className={s.soft}>Tap a photo to see what you both like.</p>
      <div className={s.orbit}>
        <svg className={s.orbitLine} viewBox="0 0 300 300" aria-hidden="true">
          <circle cx="150" cy="150" r="118" fill="none" stroke="#fff" strokeOpacity=".7" strokeDasharray="3 7" />
        </svg>
        {(["riya", "kabir", "tara"] as Who[]).map((id) => (
          <button key={id} type="button" className={`${s.orb} ${s[`orb_${id}`]}`} onClick={() => onPick(id)}>
            <img src={PEOPLE[id].photo} alt="" />
            <span>
              {PEOPLE[id].name} · {id === "tara" ? "Coffee" : PEOPLE[id].like}
            </span>
          </button>
        ))}
        <span className={s.orbVibey}>
          <Vibey size={52} />
        </span>
        <i className={`${s.spark} ${s.sparkPink}`} aria-hidden="true">✦</i>
        <i className={`${s.spark} ${s.sparkMint}`} aria-hidden="true">✦</i>
      </div>
      <p className={s.lock}>Everyone here chose to be shown.</p>
      <button type="button" className={s.btn} onClick={() => go("today")}>
        See their plans <Arrow />
      </button>
      <button type="button" className={s.linkLight} onClick={() => go("today")}>
        Explore on my own
      </button>
    </section>
  );
}

/* ---------- 03 Today in Manali ---------- */

function Today({ go, open }: { go: (s: Screen) => void; open: (s: Sheet) => void }) {
  const [verdict, setVerdict] = useState<string | null>(null);
  return (
    <main className={s.page}>
      <nav className={s.tabs} aria-label="Home">
        <span>Your trip</span>
        <span aria-current="page">Today</span>
        <span>Group chat</span>
        <span>Stay safe</span>
      </nav>
      <h1 className={s.h1}>Today in Manali</h1>
      <p className={s.dateRow}>
        <span>Tuesday, 22 December</span>
        <button type="button" className={s.linkBtn} onClick={() => go("groups")}>
          All plans <Arrow />
        </button>
      </p>
      <button type="button" className={s.askRow} onClick={() => open("ask")}>
        <Vibey size={34} />
        <span>Ask Vibey for ideas</span>
        <Out />
      </button>
      <ul className={s.stories}>
        {[
          ["t-chai", "1 pm", "Chai", "pink"],
          ["t-music", "2 pm", "Music", "mint"],
          ["t-sunset", "5:30 pm", "Sunset", "pink"],
          ["t-stars", "9 pm", "Stars", "mint"],
        ].map(([p, t, l, c]) => (
          <li key={p}>
            <button type="button" onClick={() => (l === "Music" ? go("seat") : l === "Sunset" ? go("walk") : open("surprise"))}>
              <img src={img(`${p}.webp`)} alt="" className={c === "mint" ? s.ringMint : s.ringPink} />
              <b>{t}</b>
              <span>{l}</span>
            </button>
          </li>
        ))}
      </ul>
      <article className={s.planCard}>
        <div className={s.planPic}>
          <img src={img("chai-music.webp")} alt="" />
          <span className={s.seat}>1 seat left</span>
        </div>
        <div className={s.planBody}>
          <h2>Chai &amp; music</h2>
          <button type="button" className={s.ghost} onClick={() => go("seat")}>
            See plan <Out />
          </button>
          <p>2 pm · The Slow</p>
          <p className={s.vibeyLine}>
            <Vibey size={26} /> Bring a song you&apos;d play on a road trip.
          </p>
        </div>
      </article>
      <button type="button" className={s.btnPill} onClick={() => open("surprise")}>
        <svg viewBox="0 0 20 20" className={s.ico} aria-hidden="true">
          <rect x="3" y="6" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M9 3h7v7" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        Surprise me
      </button>
      {/* from ARPIT's amber set: the check-in after yesterday's plan */}
      <section className={s.verdict} aria-label="Verdict">
        <p>
          <b>Verdict?</b> Breakfast at the German bakery
        </p>
        <div className={s.two}>
          {["Loved it", "It was okay"].map((v) => (
            <button key={v} type="button" aria-pressed={verdict === v} onClick={() => setVerdict(v)}>
              {verdict === v ? "✓ " : ""}
              {v}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

/* ---------- 04 Surprise me (and the boredom cure) ---------- */

function Surprise({ close, go, toast }: { close: () => void; go: (s: Screen) => void; toast: (t: string) => void }) {
  const [i, setI] = useState(0);
  const idea = IDEAS[i % IDEAS.length];
  return (
    <Modal title="How about this?" close={close}>
      <img className={s.ideaPic} src={idea.pic} alt="" />
      <h3 className={s.h3}>{idea.title}</h3>
      <p className={s.when}>
        <svg viewBox="0 0 20 20" className={s.ico} aria-hidden="true">
          <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10 6v4l3 2" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        {idea.when}
      </p>
      <p className={s.body}>{idea.line}</p>
      <p className={s.mintNote}>
        <Vibey size={30} /> {idea.why}
      </p>
      <button
        type="button"
        className={s.btn}
        onClick={() => {
          toast(`${idea.title} is saved. Vibey will remind you.`);
          close();
        }}
      >
        Save this plan
      </button>
      <button type="button" className={s.linkBtn} onClick={() => setI(i + 1)}>
        Show another idea
      </button>
      <button type="button" className={s.linkBtn} onClick={() => go("groups")}>
        Browse group plans
      </button>
    </Modal>
  );
}

/* ---------- Ask Vibey (amber set 01) ---------- */

function AskVibey({ close, go }: { close: () => void; go: (s: Screen) => void }) {
  const [q, setQ] = useState("");
  const [a, setA] = useState("");
  return (
    <Modal title="Ask Vibey" close={close} tone="night">
      <div className={s.askMid}>
        <Vibey size={64} />
        <form
          className={s.search}
          onSubmit={(e) => {
            e.preventDefault();
            setA(
              q.trim()
                ? "Three Vibers on your dates like that too. Chai & music at 2 pm has one seat left, and the sunset walk starts at 5:15."
                : "Try: a quiet café, a sunset spot, people who play music.",
            );
          }}
        >
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="I wanna explore Manali" aria-label="Ask Vibey" />
          <button type="submit" aria-label="Ask">
            <Arrow />
          </button>
        </form>
        {a ? <p className={s.answer}>{a}</p> : <p className={s.soft}>Find people and plans on your trip dates.</p>}
        {a && q.trim() && (
          <button type="button" className={s.btn} onClick={() => go("seat")}>
            Take the seat <Arrow />
          </button>
        )}
      </div>
    </Modal>
  );
}

/* ---------- 05 Open groups ---------- */

function Groups({ go, onTop }: { go: (s: Screen) => void; onTop: () => void }) {
  const [t, setT] = useState<"open" | "people" | "saved">("open");
  return (
    <main className={s.page}>
      <TopLine onAsk={onTop} />
      <nav className={s.tabs3} aria-label="Plans">
        {(
          [
            ["open", "Open groups"],
            ["people", "People"],
            ["saved", "Saved"],
          ] as const
        ).map(([id, l]) => (
          <button key={id} type="button" aria-current={t === id ? "page" : undefined} onClick={() => setT(id)}>
            {l}
          </button>
        ))}
      </nav>
      {t === "open" ? (
        <>
          <p className={s.kickerInk}>Old Manali · Today</p>
          <h1 className={s.h1}>Find a group</h1>
          <p className={s.sub}>Choose a plan with room for you.</p>
          <article className={s.groupCard}>
            <div className={s.planPic}>
              <img src={img("group-cafe.webp")} alt="" />
              <span className={`${s.seat} ${s.seatLow}`}>1 seat left</span>
            </div>
            <div className={s.groupBody}>
              <h2>
                Chai &amp; music <small>2 pm</small>
              </h2>
              <p>&ldquo;Coming alone? So are we. Let&apos;s swap songs over chai at The Slow.&rdquo;</p>
              <div className={s.row}>
                <Faces ids={["riya", "kabir", "tara"]} />
                <b>3 of 4</b>
                <button type="button" className={s.ghost} onClick={() => go("seat")}>
                  Meet them <Out />
                </button>
              </div>
            </div>
          </article>
          <ul className={s.list}>
            <li>
              <button type="button" onClick={() => go("walk")}>
                <img src={img("th-sunset.webp")} alt="" />
                <span>
                  <b>Watch the sunset</b>
                  <small>5:30 pm · By the river</small>
                </span>
                ›
              </button>
            </li>
            <li>
              <button type="button" onClick={() => go("seat")}>
                <img src={img("th-openmic.webp")} alt="" />
                <span>
                  <b>Open mic</b>
                  <small>7:30 pm · Old Manali</small>
                </span>
                ›
              </button>
            </li>
          </ul>
        </>
      ) : (
        <p className={s.empty}>
          {t === "people" ? "Riya, Kabir and Tara are free today. Tap a group to meet them." : "Nothing saved yet. Surprise me saves ideas here."}
        </p>
      )}
    </main>
  );
}

/* ---------- 06 Take a seat ---------- */

function Seat({ go, back }: { go: (s: Screen) => void; back: () => void }) {
  const [mine, setMine] = useState(false);
  return (
    <main className={s.page}>
      <SubTop title="Group details" back={back} />
      <h1 className={s.center1}>Chai &amp; music</h1>
      <p className={s.centerSub}>
        Today, 2–2:45 pm · The Slow
        <br />
        <small>Old Manali · {mine ? "Full" : "1 seat left"}</small>
      </p>
      <div className={s.record}>
        <span className={s.recordLabel}>
          <Vibey size={54} />
        </span>
        {(["riya", "kabir", "tara"] as Who[]).map((id) => (
          <span key={id} className={`${s.seatFace} ${s[`at_${id}`]}`}>
            <img src={PEOPLE[id].photo} alt="" />
            <b>{PEOPLE[id].name}</b>
          </span>
        ))}
        <button type="button" className={`${s.seatFace} ${s.at_you} ${mine ? s.taken : ""}`} onClick={() => setMine(!mine)}>
          {mine ? <img src={img("you.webp")} alt="" /> : <span className={s.plus}>+</span>}
          <b>Your seat</b>
        </button>
      </div>
      <div className={s.mintNote}>
        <img className={s.hostFace} src={PEOPLE.riya.photo} alt="" />
        <p>
          <b>Riya is hosting</b>
          <br />
          &ldquo;We&apos;re each picking one song. What would you play on a mountain drive?&rdquo;
        </p>
      </div>
      <button type="button" className={s.btn} onClick={() => go("song")}>
        Join this group <Arrow />
      </button>
      <p className={s.fine}>The group will see your name and photo.</p>
    </main>
  );
}

/* ---------- 07 Pick a song ---------- */

const SONGS = [
  { id: "folk", name: "Indie folk", sub: "Guitar · 6 sec", pic: img("song-folk.webp") },
  { id: "night", name: "Night drive", sub: "Soft synth · 6 sec", pic: img("song-night.webp") },
  { id: "radio", name: "Retro radio", sub: "Piano · 6 sec", pic: img("song-radio.webp") },
];
function Song({ go, back }: { go: (s: Screen) => void; back: () => void }) {
  const [pick, setPick] = useState("folk");
  const [playing, setPlaying] = useState("");
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => setPlaying(""), 6000);
    return () => clearTimeout(id);
  }, [playing]);
  return (
    <main className={s.page}>
      <SubTop title="Chai & music" back={back} />
      <h1 className={s.h1}>Pick a song</h1>
      <p className={s.sub}>Listen to a few seconds of each. Choose one to see who likes it too.</p>
      <ul className={s.songs}>
        {SONGS.map((x) => (
          <li key={x.id} className={pick === x.id ? s.picked : undefined}>
            <img src={x.pic} alt="" />
            <button type="button" className={s.songPick} aria-pressed={pick === x.id} onClick={() => setPick(x.id)}>
              <b>{x.name}</b>
              <small>{playing === x.id ? "Playing…" : x.sub}</small>
            </button>
            <span className={`${s.radio} ${pick === x.id ? s.radioOn : ""}`} aria-hidden="true">
              {pick === x.id ? "✓" : ""}
            </span>
            <button
              type="button"
              className={s.play}
              aria-label={`Play ${x.name}`}
              aria-pressed={playing === x.id}
              onClick={() => setPlaying(playing === x.id ? "" : x.id)}
            >
              {playing === x.id ? "❚❚" : "▶"}
            </button>
          </li>
        ))}
      </ul>
      <p className={s.mintNote}>
        <Vibey size={30} /> Only this group will see your choice when you share it.
      </p>
      <button type="button" className={s.btn} onClick={() => go("hello")}>
        Share my pick <Arrow />
      </button>
      <button type="button" className={s.linkBtn} onClick={() => go("find")}>
        Skip and find my table
      </button>
    </main>
  );
}

/* ---------- 08 Say hello ---------- */

function Hello({ back, onSend, skip }: { back: () => void; onSend: (t: string) => void; skip: () => void }) {
  const [text, setText] = useState("What's the first song you play on a road trip?");
  return (
    <main className={s.page}>
      <SubTop title="Chai & music" back={back} />
      <h1 className={s.center1}>Same song!</h1>
      <p className={s.centerSub}>You and Riya both picked Indie folk.</p>
      <div className={s.match}>
        <span>
          <img src={img("you.webp")} alt="" />
          <b>You</b>
        </span>
        <span className={s.cover}>
          <img src={img("song-folk.webp")} alt="" />
        </span>
        <span>
          <img src={PEOPLE.riya.photo} alt="" />
          <b>Riya</b>
        </span>
      </div>
      <div className={s.msgRow}>
        <img src={PEOPLE.riya.photo} alt="" />
        <p className={s.them}>
          <b>Riya</b>I save this one for the first glimpse of snow.
        </p>
      </div>
      <form
        className={s.sayHi}
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) onSend(text.trim());
        }}
      >
        <p>
          <Vibey size={30} /> <b>Want to say hi?</b>
        </p>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} aria-label="Your first message" />
        <button type="submit" className={s.btn}>
          Send to the group
        </button>
      </form>
      <button type="button" className={s.linkBtn} onClick={skip}>
        Go to chat without sending
      </button>
    </main>
  );
}

/* ---------- 09 Group chat, with Vibey's catch-up and the sunset poll (amber set) ---------- */

function Chat({
  go,
  sent,
  onSend,
  open,
}: {
  go: (s: Screen) => void;
  sent: string[];
  onSend: (t: string) => void;
  open: (s: Sheet) => void;
}) {
  const [draft, setDraft] = useState("");
  const [catchup, setCatchup] = useState(true);
  const [vote, setVote] = useState<number | null>(0);
  const [cab, setCab] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (sent.length) end.current?.scrollIntoView({ block: "end" });
  }, [sent.length]);
  const options = [
    ["The cliff", 6],
    ["The river", 3],
    ["Both, obviously", 2],
  ] as const;
  return (
    <main className={`${s.page} ${s.chatPage}`}>
      <nav className={s.tabs3} aria-label="Chats">
        <span aria-current="page">Chats</span>
        <span>Group chat</span>
        <span>Notifications</span>
      </nav>
      <header className={s.chatHead}>
        <span>
          <h1>Chai &amp; music</h1>
          <small>4 people · Today at 2 pm</small>
        </span>
        <Faces ids={["riya", "kabir", "tara"]} size={30} />
      </header>
      <section className={s.meetCard}>
        <Vibey size={36} />
        <p>
          <b>You&apos;re meeting at The Slow.</b>
          <br />
          Look for a pink cassette on someone&apos;s phone.
        </p>
        <button type="button" className={s.ghostWide} onClick={() => go("find")}>
          Show our table card <Out />
        </button>
      </section>
      <section className={s.catchup}>
        <button type="button" className={s.catchHead} aria-expanded={catchup} onClick={() => setCatchup(!catchup)}>
          <Vibey size={28} /> <b>Vibey&apos;s catch-up</b> <span>{catchup ? "⌃" : "⌄"}</span>
        </button>
        {catchup && (
          <>
            <p>One cab seat is left for tomorrow. Jas is taking votes for sunset at the cliff or the river.</p>
            <small>From this chat</small>
          </>
        )}
      </section>
      <section className={s.cabCard}>
        <p>
          <span>Rohan asked</span> <b>{cab ? "4 of 4 in" : "3 of 4 in"}</b>
        </p>
        <h3>Split the cab from the bus stand</h3>
        <span className={s.meter}>
          <i style={{ width: cab ? "100%" : "75%" }} />
        </span>
        <div className={s.row}>
          <small>
            Tomorrow, 6:30 am
            <br />
            About ₹300 each
          </small>
          <button type="button" className={s.amber} aria-pressed={cab} onClick={() => setCab(!cab)}>
            {cab ? "You're in" : "Count me in"}
          </button>
        </div>
      </section>
      <div className={s.msgs}>
        {[
          ["riya", "1:39 pm", "I'll be near the café entrance. Look for my cream sweater."],
          ["kabir", "1:42 pm", "I let the person in the back seat choose first."],
        ].map(([id, t, m]) => (
          <div key={t} className={s.msgRow}>
            <img src={PEOPLE[id as Who].photo} alt="" />
            <p className={s.them}>
              <b>
                {PEOPLE[id as Who].name} <small>{t}</small>
              </b>
              {m}
            </p>
          </div>
        ))}
        <section className={s.poll}>
          <p>
            <b>Jas&apos;s poll</b> <small>{11 + (vote === null ? 0 : 1)} votes</small>
          </p>
          <h3>Sunset tonight: the cliff or the river?</h3>
          {options.map(([l, n], i) => {
            const c = n + (vote === i ? 1 : 0);
            return (
              <button key={l} type="button" aria-pressed={vote === i} onClick={() => setVote(vote === i ? null : i)}>
                <i style={{ width: `${(c / 12) * 100}%` }} />
                <span>
                  {vote === i ? "✓ " : ""}
                  {l}
                </span>
                <b>{c}</b>
              </button>
            );
          })}
          <small>{vote === null ? "Tap an option to vote" : "You voted · Tap another option to change"}</small>
        </section>
        <section className={s.makePlan}>
          <p>
            <Vibey size={30} /> <b>Make it a plan?</b> Vibey can draft the leading option.
          </p>
          <button type="button" className={s.btn} onClick={() => open("draft")}>
            Review sunset draft <Out />
          </button>
        </section>
        {sent.map((m, i) => (
          <p key={i} className={s.mine}>
            <b>You</b>
            {m}
          </p>
        ))}
        <button type="button" className={s.linkBtn} onClick={() => go("vote")}>
          Vote on our next stop
        </button>
        <div ref={end} />
      </div>
      <form
        className={s.compose}
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          onSend(draft.trim());
          setDraft("");
        }}
      >
        <button type="button" aria-label="Start a vote" onClick={() => go("vote")}>
          <svg viewBox="0 0 20 20" className={s.ico} aria-hidden="true">
            <path d="M5 15V9M10 15V5M15 15v-4" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </button>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message the group" aria-label="Message the group" />
        <button type="submit" aria-label="Send" className={s.send}>
          <svg viewBox="0 0 20 20" className={s.ico} aria-hidden="true">
            <path d="M3 10 17 3l-5 14-2-6z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </button>
      </form>
    </main>
  );
}

/* ---------- Review plan (amber set 08) ---------- */

function Draft({ close, toast }: { close: () => void; toast: (t: string) => void }) {
  const [where, setWhere] = useState("");
  return (
    <Modal title="Review plan" close={close}>
      <p className={s.pinkNote}>
        <Vibey size={36} />
        <span>
          <b>Draft by Vibey</b>
          <br />
          The cliff leads the poll. Nikhil suggested 5:30 pm.
        </span>
      </p>
      <label className={s.field}>
        Plan name
        <input defaultValue="Sunset at the cliff" />
      </label>
      <label className={s.field}>
        When
        <input defaultValue="Today, 5:30 pm" />
      </label>
      <label className={s.field}>
        Meet at
        <input value={where} onChange={(e) => setWhere(e.target.value)} placeholder="Add a public meeting point" />
      </label>
      <p className={s.fine}>Shared with this group only. Voting doesn&apos;t RSVP anyone.</p>
      <button
        type="button"
        className={s.btn}
        onClick={() => {
          toast("Plan shared with the group.");
          close();
        }}
      >
        Share plan
      </button>
      <button type="button" className={s.linkBtn} onClick={close}>
        Discard draft
      </button>
    </Modal>
  );
}

/* ---------- 10 Find your group ---------- */

function Find({ go, back, open }: { go: (s: Screen) => void; back: () => void; open: () => void }) {
  return (
    <main className={s.page}>
      <SubTop title="Chai & music" back={back} />
      <h1 className={s.center1}>Find your group</h1>
      <p className={s.centerSub}>Look for someone at the café holding up the same picture and number.</p>
      <TicketCard />
      <button type="button" className={s.btn} onClick={open}>
        Show full screen ⤢
      </button>
      <button type="button" className={s.linkBtn} onClick={() => go("chat")}>
        We found each other
      </button>
      <p className={s.fine}>Your live location stays private.</p>
    </main>
  );
}
function TicketCard() {
  return (
    <div className={s.ticket}>
      <p>
        <span>VIBERS CLUB</span>
        <b>Table 04</b>
      </p>
      <img src={img("cassette.webp")} alt="A pink cassette" />
      <h3>Pink cassette</h3>
      <div className={s.row}>
        <span>
          <b>The Slow · 2 pm</b>
          <br />
          <small>Old Manali</small>
        </span>
        <Faces ids={["riya", "kabir", "tara"]} size={30} />
      </div>
    </div>
  );
}
function Ticket({ close }: { close: () => void }) {
  return (
    <div className={s.full} role="dialog" aria-modal="true" aria-label="Table card" onClick={close}>
      <TicketCard />
      <p>Tap anywhere to close</p>
    </div>
  );
}

/* ---------- 11 Vote together ---------- */

function Vote({ go, back }: { go: (s: Screen) => void; back: () => void }) {
  const [pick, setPick] = useState(0);
  const opts = [
    ["By the river", 2],
    ["From the café roof", 1],
  ] as const;
  return (
    <main className={s.page}>
      <SubTop title="Group vote" back={back} />
      <div className={s.msgRow}>
        <img src={PEOPLE.tara.photo} alt="" />
        <p className={s.them}>
          <b>
            Tara <small>2:32 pm</small>
          </b>
          Anyone up for sunset after chai?
        </p>
      </div>
      <section className={s.voteCard}>
        <img src={img("sunset-vote.webp")} alt="" />
        <div>
          <p>
            <span>Tara&apos;s question</span> <span>4 votes</span>
          </p>
          <h2>Where should we watch the sunset?</h2>
          {opts.map(([l, n], i) => {
            const c = n + (pick === i ? 1 : 0);
            return (
              <button key={l} type="button" aria-pressed={pick === i} onClick={() => setPick(i)}>
                <i style={{ width: `${(c / 4) * 100}%` }} />
                <span>
                  {pick === i ? "✓ " : ""}
                  {l}
                </span>
                <b>{c}</b>
              </button>
            );
          })}
          <small>Tap another option to change your vote.</small>
        </div>
      </section>
      <p className={s.vibeyLine}>
        <Vibey size={30} /> It&apos;s a short walk from the café. Voting doesn&apos;t sign you up.
      </p>
      <button type="button" className={s.btn} onClick={() => go("walk")}>
        See the riverside plan <Arrow />
      </button>
    </main>
  );
}

/* ---------- 12 Sunset walk ---------- */

function Walk({ go, back, toast }: { go: (s: Screen) => void; back: () => void; toast: (t: string) => void }) {
  const [in_, setIn] = useState(false);
  return (
    <main className={`${s.page} ${s.flush}`}>
      <SubTop title="Plan details" back={back} />
      <img className={s.hero} src={img("sunset-river.webp")} alt="" />
      <div className={s.pad}>
        <p className={s.kickerInk}>Today · Old Manali</p>
        <h1 className={s.h1}>Sunset by the river</h1>
        <ul className={s.facts}>
          <li>
            <span aria-hidden="true">◷</span>
            <p>
              <b>Meet at 5:15 pm</b>
              <br />
              We&apos;ll walk together to the river.
            </p>
          </li>
          <li>
            <span aria-hidden="true">⌖</span>
            <p>
              <b>Outside The Slow</b>
              <br />
              Look for the same pink cassette.
            </p>
          </li>
        </ul>
        <p className={s.row}>
          <Faces ids={["riya", "kabir", "tara"]} />
          <b>Riya, Kabir and Tara{in_ ? " and you" : ""} are going.</b>
        </p>
        {in_ ? (
          <button type="button" className={s.btn} onClick={() => go("photo")}>
            Later that evening <Arrow />
          </button>
        ) : (
          <button
            type="button"
            className={s.btn}
            onClick={() => {
              setIn(true);
              toast("You're in. See you at 5:15.");
            }}
          >
            Join the walk <Arrow />
          </button>
        )}
        <button type="button" className={s.linkBtn} onClick={() => go("chat")}>
          Back to the group
        </button>
      </div>
    </main>
  );
}

/* ---------- 13 Group photo ---------- */

function Photo({ go, back, toast }: { go: (s: Screen) => void; back: () => void; toast: (t: string) => void }) {
  const [how, setHow] = useState("Loved it");
  return (
    <main className={s.page}>
      <SubTop title="Your trip" back={back} />
      <p className={s.kickerInk}>Manali · 22 December</p>
      <h1 className={s.h1}>Your day together</h1>
      <p className={s.sub}>From a cup of chai to sunset by the river.</p>
      <figure className={s.polaroid}>
        <img src={img("selfie.webp")} alt="Riya, you, Kabir and Tara by the river" />
        <figcaption>
          <img src={PEOPLE.tara.photo} alt="" /> <b>Tara shared this</b> <small>Group only</small>
        </figcaption>
      </figure>
      <section className={s.how}>
        <h2>How was the meetup?</h2>
        <div className={s.two}>
          {["Loved it", "It was okay"].map((v) => (
            <button key={v} type="button" aria-pressed={how === v} onClick={() => setHow(v)}>
              {how === v ? "✓ " : ""}
              {v}
            </button>
          ))}
        </div>
      </section>
      <button type="button" className={s.btn} onClick={() => go("touch")}>
        Stay in touch
      </button>
      <button type="button" className={s.linkBtn} onClick={() => toast("Thanks. The team reads every report, and nobody is told it was you.")}>
        Report a problem
      </button>
    </main>
  );
}

/* ---------- 14 Stay in touch ---------- */

function Touch({ back, done }: { back: () => void; done: (t: string) => void }) {
  const [chosen, setChosen] = useState<Who[]>(["riya"]);
  return (
    <main className={s.page}>
      <SubTop title="Your group" back={back} />
      <h1 className={s.h1}>Stay in touch?</h1>
      <p className={s.sub}>Choose who you&apos;d like to see again.</p>
      <div className={s.wideCard}>
        <img src={img("selfie-wide.webp")} alt="" />
        <p>
          <Vibey size={32} /> Chat opens only if you both say yes. Your choices stay private.
        </p>
      </div>
      <ul className={s.choose}>
        {(["riya", "kabir", "tara"] as Who[]).map((id) => {
          const on = chosen.includes(id);
          return (
            <li key={id}>
              <img src={PEOPLE[id].photo} alt="" />
              <span>
                <b>{PEOPLE[id].name}</b>
                <small>{PEOPLE[id].like}</small>
              </span>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setChosen(on ? chosen.filter((x) => x !== id) : [...chosen, id])}
              >
                {on ? "✓ Selected" : "Choose"}
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        className={s.btn}
        onClick={() =>
          done(
            chosen.length
              ? `Saved. If ${chosen.map((c) => PEOPLE[c].name).join(" or ")} says yes too, a chat opens.`
              : "Saved. Nobody was picked, and nobody is told.",
          )
        }
      >
        Save my choices ✓
      </button>
      <button type="button" className={s.linkBtn} onClick={() => done("No problem. Nobody is told.")}>
        No thanks
      </button>
    </main>
  );
}
