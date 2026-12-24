"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/ui";
import { events, places } from "@/lib/demo/data";
import { Albums } from "@/features/profile/Albums";
import { useInPreview } from "@/features/polish/polish";
import { viberById } from "@/lib/demo/people";
import { useDemo } from "@/lib/demo/store";
import { areas, intents, interestById } from "@/lib/taxonomy";
import { setVouchHidden, useHiddenVouches } from "./hiddenVouches";
import s from "./profileV2.module.css";

/**
 * What every profile option at /preview/profile-v2 shares (ARPIT, 2026-12-12): the data, the chapter
 * tabs I to V with their content, and the checked list under the members' card. The options differ
 * only in how the page is laid out around them.
 */

export const TABS = [
  { id: "about", label: "About" },
  { id: "plans", label: "Plans" },
  { id: "posts", label: "Posts" },
  { id: "connections", label: "Connections" },
  { id: "events", label: "Events" },
] as const;
export type Tab = (typeof TABS)[number]["id"];
export const ROMAN = ["I", "II", "III", "IV", "V"];

/** sample facts the demo store does not hold yet (M2 makes them real) */
export const SAMPLE = {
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
  /** photos from the club's own chapter clips, standing in for the Viber's albums */
  photos: [
    "/home/sections/plans-valley.webp",
    "/home/sections/plans-bonfire.webp",
    "/home/sections/explore-ridge.webp",
    "/home/sections/day-plans-clouds.webp",
    "/home/sections/safe-trail.webp",
  ],
};

/** the profile's data and the page's own state (open chapter, viewing as, ID check) */
export function useProfile() {
  const me = useDemo((st) => st.me);
  const connections = useDemo((st) => st.connections);
  const allPosts = useDemo((st) => st.posts);
  const rsvps = useDemo((st) => st.rsvps);
  const [tab, setTab] = useState<Tab>("about");
  const [asViber, setAsViber] = useState(false);
  const [idChecked, setIdChecked] = useState(true);
  const [asked, setAsked] = useState(false);
  const hiddenVouches = useHiddenVouches();

  const posts = useMemo(() => allPosts.filter((p) => p.authorId === "me"), [allPosts]);
  const connected = useMemo(
    () => Object.entries(connections).filter(([, c]) => c === "connected").map(([id]) => viberById[id]).filter(Boolean),
    [connections],
  );
  const myEvents = useMemo(() => {
    const going = events.filter((e) => rsvps[e.id]);
    return going.length ? going : events.slice(0, 2);
  }, [rsvps]);

  // the option strip and the /preview settings show only under /preview/profile-v2
  const inPreview = useInPreview();
  const path = usePathname() ?? "";
  const polish = path.startsWith("/preview/profile-v2");
  const settingsHref = inPreview ? "/preview/profile/settings" : "/profile/settings";
  const name = me.name || "You";
  const tags = me.interests.map((id) => `#${(interestById[id]?.label ?? id).replace(/\s+/g, "")}`);
  const intentLabels = me.intents.map((id) => intents[id].label);
  const where = `${me.status === "local" ? "Local" : "Visiting"} · ${areas[me.area].label}`;
  const figures = [
    { n: SAMPLE.pastPlans.length, label: "Plans done" },
    { n: connected.length + 12, label: "Vibers met" },
    { n: SAMPLE.vouches.length, label: "Vouches" },
    { n: 3, label: "Places stayed" },
  ];
  return {
    me, name, polish, settingsHref, tags, intentLabels, where, figures, posts, connected, myEvents,
    tab, setTab, asViber, setAsViber, idChecked, setIdChecked, asked, setAsked, hiddenVouches,
  };
}
export type Profile = ReturnType<typeof useProfile>;

export const OPTIONS = [
  { href: "/preview/profile-v2", letter: "A", label: "The Feature" },
  { href: "/preview/profile-v2/letter", letter: "B", label: "The Letter" },
  { href: "/preview/profile-v2/split", letter: "C", label: "The Split" },
  { href: "/preview/profile-v2/album", letter: "D", label: "The Album" },
] as const;

/** a strip to flip between the options while ARPIT picks one (demo only) */
export function OptionSwitcher({ current }: { current: (typeof OPTIONS)[number]["letter"] }) {
  return (
    <nav className={s.options} aria-label="Profile options">
      <span className={s.optionsLabel}>Option</span>
      {OPTIONS.map((o) => (
        <Link key={o.letter} href={o.href} aria-current={o.letter === current ? "page" : undefined}>
          <b>{o.letter}</b> {o.label}
        </Link>
      ))}
    </nav>
  );
}

/** the one amber action: Edit on your own profile, Connect when viewing as a Viber */
export function MainAction({ p, className }: { p: Profile; className?: string }) {
  const cls = `${s.primary} ${className ?? ""}`;
  return p.asViber ? (
    <button type="button" className={cls} onClick={() => p.setAsked(true)} aria-pressed={p.asked}>
      {p.asked ? "Request sent" : `Connect with ${p.name}`}
    </button>
  ) : (
    <Link href={p.settingsHref} className={cls}>
      Edit profile
    </Link>
  );
}

export function ViewAs({ p, className }: { p: Profile; className?: string }) {
  return (
    <div className={`${s.viewAs} ${className ?? ""}`} role="group" aria-label="View this profile as">
      <button type="button" aria-pressed={!p.asViber} onClick={() => p.setAsViber(false)}>You</button>
      <button type="button" aria-pressed={p.asViber} onClick={() => p.setAsViber(true)}>A Viber</button>
    </div>
  );
}

/** chapter tabs I to V and the open chapter */
export function Chapters({ p, id, className }: { p: Profile; id: string; className?: string }) {
  const { me, tab, posts, connected, myEvents } = p;
  return (
    <div className={className}>
      <div className={s.tabs} role="tablist" aria-label="Profile chapters">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`${id}-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`${id}-panel`}
            className={s.tab}
            onClick={() => p.setTab(t.id)}
          >
            <span className={s.roman}>{ROMAN[i]}</span>
            {t.label}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${tab}`} className={s.panel}>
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
                    const who = viberById[v.from];
                    const hidden = p.hiddenVouches.includes(v.from);
                    // a hidden vouch stays yours to read; other Vibers never see it
                    if (hidden && p.asViber) return null;
                    return (
                      <li key={v.from} className={hidden ? s.vouchHidden : undefined}>
                        {hidden && <p className={s.vouchNote}>Hidden. Only you can see this one.</p>}
                        <p className={s.vouchText}>&ldquo;{v.text}&rdquo;</p>
                        <p className={s.vouchBy}>
                          <Avatar name={who?.name ?? v.from} src={who?.photoUrl} size={28} />
                          <span>
                            <b>{who?.name ?? v.from}</b> after {v.plan}
                          </span>
                          {!p.asViber && !p.polish && (
                            <button
                              type="button"
                              className={s.vouchToggle}
                              onClick={() => setVouchHidden(v.from, !hidden)}
                              aria-label={`${hidden ? "Show" : "Hide"} ${who?.name ?? v.from}'s vouch on your profile`}
                            >
                              {hidden ? "Show on profile" : "Hide"}
                            </button>
                          )}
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
                <Albums />
                <h2 className={s.h2}>Posts</h2>
                {posts.length ? (
                  <ul className={s.postGrid}>
                    {posts.map((post) => {
                      const place = places.find((x) => x.id === post.placeId);
                      return (
                        <li key={post.id} className={s.postTile}>
                          {post.photoUrl ? (
                            <figure>
                              {/* eslint-disable-next-line @next/next/no-img-element -- a photo kept in this browser */}
                              <img src={post.photoUrl} alt={post.text || "Your photo"} />
                              {post.text && <figcaption>{post.text}</figcaption>}
                            </figure>
                          ) : (
                            <p className={s.postText}>
                              {post.text}
                              {place && <span>{place.name}</span>}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className={s.empty}>
                    Nothing posted yet. Tap <b>+</b> to ignite the vibe. The mountains are patient.
                  </p>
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
  );
}

/** what has been checked; flags never show unless one is red (a ban) */
export function Checks({ p, title = "The fine print, checked" }: { p: Profile; title?: string }) {
  const { asViber, idChecked, setIdChecked } = p;
  return (
    <>
      <h2 className={s.asideTitle}>{title}</h2>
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
    </>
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
