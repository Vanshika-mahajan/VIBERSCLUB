"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/ui";
import { events } from "@/lib/demo/data";
import { viberById } from "@/lib/demo/people";
import { useDemo } from "@/lib/demo/store";
import { areas, intents, interestById } from "@/lib/taxonomy";
import s from "./profileV2.module.css";

/**
 * The profile reimagined as a magazine feature about one Viber (ARPIT, 2026-12-12, from their
 * reference mock): a cover with the name set like a masthead, the vibe as a pull quote, big figures,
 * chapter tabs I to V, and a members' card with what has been checked (age from the age check).
 * Flags never show unless one is red, which means a ban. Demo only, at /preview/profile-v2.
 */

const TABS = [
  { id: "about", label: "About" },
  { id: "plans", label: "Plans" },
  { id: "posts", label: "Posts" },
  { id: "connections", label: "Connections" },
  { id: "events", label: "Events" },
] as const;
type Tab = (typeof TABS)[number]["id"];
const ROMAN = ["I", "II", "III", "IV", "V"];

/** sample facts the demo store does not hold yet (M2 makes them real) */
const SAMPLE = {
  memberNo: "0142",
  since: "Dec 2026",
  age: 24,
  ageMethod: "DigiLocker",
  arrives: "14 Dec",
  leaves: "21 Dec",
  languages: ["Hindi", "English", "a little Punjabi"],
  pastPlans: [
    { when: "Sat 6 Dec", title: "Sunrise walk to Jogini falls", people: 6 },
    { when: "Thu 4 Dec", title: "Slow coffee at The Slow Pine", people: 3 },
    { when: "Tue 2 Dec", title: "Bonfire and stories, Old Manali", people: 9 },
  ],
  vouches: [
    { from: "tashi", text: "Kept the pace, kept the jokes coming. Would trek with again.", plan: "Hampta day hike" },
    { from: "nima-sherpa", text: "Turned up on time and stayed for the second pot.", plan: "Slow coffee" },
    { from: "pema", text: "Brought marshmallows for strangers. Elite behaviour.", plan: "Bonfire and stories" },
  ],
};

export function ProfileV2() {
  const me = useDemo((st) => st.me);
  const connections = useDemo((st) => st.connections);
  const allPosts = useDemo((st) => st.posts);
  const posts = useMemo(() => allPosts.filter((p) => p.authorId === "me"), [allPosts]);
  const rsvps = useDemo((st) => st.rsvps);
  const [tab, setTab] = useState<Tab>("about");
  const [asViber, setAsViber] = useState(false);
  const [idChecked, setIdChecked] = useState(true);
  const [asked, setAsked] = useState(false);

  const connected = useMemo(
    () => Object.entries(connections).filter(([, c]) => c === "connected").map(([id]) => viberById[id]).filter(Boolean),
    [connections],
  );
  const myEvents = useMemo(() => {
    const going = events.filter((e) => rsvps[e.id]);
    return going.length ? going : events.slice(0, 2);
  }, [rsvps]);

  const name = me.name || "You";
  const tags = me.interests.map((id) => `#${(interestById[id]?.label ?? id).replace(/\s+/g, "")}`);
  const figures = [
    { n: SAMPLE.pastPlans.length, label: "Plans done" },
    { n: connected.length + 12, label: "Vibers met" },
    { n: SAMPLE.vouches.length, label: "Vouches" },
    { n: 3, label: "Places stayed" },
  ];

  return (
    <article className={s.page} aria-labelledby="pv2-name">
      {/* the cover: a full-bleed photo with the issue line */}
      <div className={`${s.cover} vc-bleed`} data-tone="dark">
        {/* eslint-disable-next-line @next/next/no-img-element -- a fixed demo photo */}
        <img src="/home/sections/plans-valley.webp" alt="" className={s.coverImg} />
        <p className={s.issue}>
          <span>Vibers Club</span>
          <span>Member feature</span>
          <span>No. {SAMPLE.memberNo}</span>
        </p>
      </div>

      {/* masthead: portrait, name, where and when, one action */}
      <header className={s.mast}>
        <div className={s.portrait}>
          <Avatar name={name} size={168} className={s.portraitImg} />
        </div>
        <div className={s.mastText}>
          <p className={s.kicker}>{me.status === "local" ? "Local" : "Visiting"} · {areas[me.area].label}</p>
          <h1 id="pv2-name" className={s.name}>{name}</h1>
          <p className={s.when}>
            In town <b>{SAMPLE.arrives}</b> to <b>{SAMPLE.leaves}</b>
            <span className={s.dot} aria-hidden="true">·</span>
            {SAMPLE.age} <span className={s.tick} aria-label="age verified">✓</span>
          </p>
        </div>
        <div className={s.actions}>
          {asViber ? (
            <button type="button" className={s.primary} onClick={() => setAsked(true)} aria-pressed={asked}>
              {asked ? "Request sent" : `Connect with ${name}`}
            </button>
          ) : (
            <Link href="/preview/profile/settings" className={s.primary}>
              Edit profile
            </Link>
          )}
          <div className={s.viewAs} role="group" aria-label="View this profile as">
            <button type="button" aria-pressed={!asViber} onClick={() => setAsViber(false)}>You</button>
            <button type="button" aria-pressed={asViber} onClick={() => setAsViber(true)}>A Viber</button>
          </div>
        </div>
      </header>

      {/* the vibe as a pull quote, interests as an index line */}
      <section className={s.quoteWrap} aria-label="Vibe">
        <blockquote className={s.quote}>
          <span className={s.mark} aria-hidden="true">&ldquo;</span>
          {me.vibe || "No bio. Just vibes."}
        </blockquote>
        <p className={s.index}>
          {tags.map((t) => (
            <span key={t} className={s.tag}>{t}</span>
          ))}
          {me.intents.map((id) => (
            <span key={id} className={s.intent}>{intents[id].label}</span>
          ))}
        </p>
      </section>

      {/* the numbers, set like a magazine's figures */}
      <dl className={s.figures}>
        {figures.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{String(f.n).padStart(2, "0")}</dd>
          </div>
        ))}
      </dl>

      <div className={s.body}>
        <div className={s.main}>
          <div className={s.tabs} role="tablist" aria-label="Profile chapters">
            {TABS.map((t, i) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`pv2-tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls="pv2-panel"
                className={s.tab}
                onClick={() => setTab(t.id)}
              >
                <span className={s.roman}>{ROMAN[i]}</span>
                {t.label}
              </button>
            ))}
          </div>

          <div id="pv2-panel" role="tabpanel" aria-labelledby={`pv2-tab-${tab}`} className={s.panel}>
            {tab === "about" && (
              <>
                <h2 className={s.h2}>The short version</h2>
                <dl className={s.ledger}>
                  <Row k="Staying in" v={areas[me.area].label} />
                  <Row k="Dates" v={`${SAMPLE.arrives} to ${SAMPLE.leaves}`} />
                  <Row k="Speaks" v={SAMPLE.languages.join(", ")} />
                  <Row k="Here for" v={me.intents.map((id) => intents[id].label).join(", ") || "Just exploring"} />
                </dl>
                <h2 className={s.h2}>What Vibers say</h2>
                <ul className={s.vouches}>
                  {SAMPLE.vouches.map((v) => {
                    const p = viberById[v.from];
                    return (
                      <li key={v.from}>
                        <p className={s.vouchText}>&ldquo;{v.text}&rdquo;</p>
                        <p className={s.vouchBy}>
                          <Avatar name={p?.name ?? v.from} src={p?.photoUrl} size={28} />
                          <span>
                            <b>{p?.name ?? v.from}</b> after {v.plan}
                          </span>
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            {tab === "plans" && (
              <>
                <h2 className={s.h2}>Plans done</h2>
                <ol className={s.rows}>
                  {SAMPLE.pastPlans.map((p) => (
                    <li key={p.title}>
                      <span className={s.rowWhen}>{p.when}</span>
                      <span className={s.rowTitle}>{p.title}</span>
                      <span className={s.rowMeta}>{p.people} Vibers</span>
                    </li>
                  ))}
                </ol>
                <p className={s.foot}>Every plan here ended with a &ldquo;Did it go okay?&rdquo; and a yes.</p>
              </>
            )}

            {tab === "posts" && (
              <>
                <h2 className={s.h2}>Posts</h2>
                {posts.length ? (
                  <ul className={s.rows}>
                    {posts.map((p) => (
                      <li key={p.id}>
                        <span className={s.rowTitle}>{p.text || "A photo"}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={s.empty}>Nothing posted yet. The mountains are patient.</p>
                )}
              </>
            )}

            {tab === "connections" && (
              <>
                <h2 className={s.h2}>Connections</h2>
                {connected.length ? (
                  <ul className={s.people}>
                    {connected.map((v) => (
                      <li key={v.id}>
                        <Link href={`/vibers/${v.id}`} className={s.person}>
                          <Avatar name={v.name} src={v.photoUrl} size={56} />
                          <span>
                            <b>{v.name}</b>
                            <span className={s.role}>{v.role}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={s.empty}>No connections yet. Say hi to someone on your dates.</p>
                )}
              </>
            )}

            {tab === "events" && (
              <>
                <h2 className={s.h2}>Events</h2>
                <ol className={s.rows}>
                  {myEvents.map((e) => (
                    <li key={e.id}>
                      <span className={s.rowWhen}>{e.time}</span>
                      <Link href={`/events/${e.id}`} className={s.rowTitle}>{e.title}</Link>
                      <span className={s.rowMeta}>{areas[e.area].label}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
        </div>

        {/* the members' card and the checks behind it */}
        <aside className={s.aside} aria-label={`Trust certificate of ${name}`}>
          <div className={s.card} data-tone="dark">
            <div className={s.cardTop}>
              <span className={s.cardBrand}>Vibers Club</span>
              <span className={s.cardNo}>No. {SAMPLE.memberNo}</span>
            </div>
            <p className={s.cardName}>{name}</p>
            <dl className={s.cardFacts}>
              <div>
                <dt>Member since</dt>
                <dd>{SAMPLE.since}</dd>
              </div>
              <div>
                <dt>Age</dt>
                <dd>{SAMPLE.age}, verified</dd>
              </div>
            </dl>
            <svg className={s.stamp} viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="40" cy="40" r="29" fill="none" stroke="currentColor" strokeWidth="0.8" />
              <text x="40" y="37" textAnchor="middle">CHECKED</text>
              <text x="40" y="50" textAnchor="middle">2026</text>
            </svg>
          </div>

          <h2 className={s.asideTitle}>The fine print, checked</h2>
          <dl className={s.checks}>
            <Check k="Phone" v="Checked" ok />
            <Check k="Age" v={`${SAMPLE.age} · ${SAMPLE.ageMethod}`} ok />
            {idChecked ? (
              <Check k="Government ID" v="Checked" ok />
            ) : (
              <div className={s.check}>
                <dt>Government ID</dt>
                <dd>
                  {asViber ? (
                    <span className={s.muted}>Not yet</span>
                  ) : (
                    <button type="button" className={s.link} onClick={() => setIdChecked(true)}>Check my ID</button>
                  )}
                </dd>
              </div>
            )}
            <Check k="Record" v="Clean" ok />
          </dl>
          <p className={s.note}>
            Flags stay private while things get sorted. A profile only shows one if it&rsquo;s real, which means a ban.
          </p>
          {!asViber && (
            <button type="button" className={s.link} onClick={() => setIdChecked((v) => !v)}>
              {idChecked ? "Demo: show without an ID check" : "Demo: show with the ID checked"}
            </button>
          )}
        </aside>
      </div>
    </article>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className={s.row}>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

function Check({ k, v, ok }: { k: string; v: string; ok?: boolean }) {
  return (
    <div className={s.check}>
      <dt>{k}</dt>
      <dd>
        {ok && <span className={s.ok} aria-hidden="true">✓ </span>}
        {v}
      </dd>
    </div>
  );
}
