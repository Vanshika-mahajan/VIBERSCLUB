"use client";

import { shownOnProfile } from "@/lib/demo/trust";
import type { Certificate } from "@/features/trust/TrustCertificate";
import s from "./passport.module.css";

function num(name: string): string {
  let h = 7;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return `VC${String(h % 10000000).padStart(7, "0")}`;
}

/**
 * The trust certificate as a real passport (ARPIT, 2026-12-09: "trust passport should feel like it is a
 * passport"): a leather cover with the gold crest, a data page with a guilloche ground, a photo box,
 * passport fields, ink stamps for each check, and a machine-readable line at the foot. Same facts as the
 * certificate: flags stay private until one is red, then a red BANNED stamp crosses the page.
 */
export function TrustPassport({ c, mine = false, onVerify }: { c: Certificate; mine?: boolean; onVerify?: () => void }) {
  const banned = shownOnProfile(c.level) === "red";
  const no = num(c.name);
  const mrz = `P<VIBERS<<${c.name.toUpperCase().replace(/[^A-Z]/g, "")}`.padEnd(44, "<").slice(0, 44);
  return (
    <section aria-label={`Trust passport of ${c.name}`} className={s.book}>
      <div className={s.cover} aria-hidden="true">
        <svg viewBox="0 0 60 60" className={s.crest}>
          <circle cx="30" cy="30" r="26" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="30" cy="30" r="21" fill="none" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 2" />
          <path d="M14 40 L24 24 L30 32 L36 20 L46 40 Z" fill="currentColor" />
          <circle cx="40" cy="18" r="3" fill="currentColor" />
        </svg>
        <p className={s.coverTitle}>Trust passport</p>
        <p className={s.coverSub}>Vibers Club · Manali</p>
      </div>
      <div className={s.page}>
        <div className={s.pageHead}>
          <p className={s.issuer}>Vibers Club · Trust passport</p>
          <p className={s.no}>
            <span className={s.label}>No.</span> {no}
          </p>
        </div>
        <div className={s.data}>
          <div className={s.photo} aria-hidden="true">
            {c.name.slice(0, 1).toUpperCase()}
          </div>
          <dl className={s.fields}>
            <div>
              <dt className={s.label}>Name</dt>
              <dd className={s.name}>{c.name}</dd>
            </div>
            <div>
              <dt className={s.label}>Member since</dt>
              <dd>{c.since}</dd>
            </div>
            <div>
              <dt className={s.label}>Plans done</dt>
              <dd>{c.plansDone}</dd>
            </div>
            <div>
              <dt className={s.label}>Vibers met</dt>
              <dd>{c.vibersMet}</dd>
            </div>
            <div>
              <dt className={s.label}>Issued at</dt>
              <dd>Manali, HP</dd>
            </div>
            <div>
              <dt className={s.label}>Red flags</dt>
              <dd>{banned ? "Red" : "None"}</dd>
            </div>
          </dl>
        </div>
        <ul className={s.stamps} aria-label="Checks">
          <li className={`${s.stamp} ${c.phone ? s.ok : s.todo}`} style={{ rotate: "-8deg" }}>
            <span className={s.stampTop}>Phone</span>
            <b>{c.phone ? "Checked" : "Not yet"}</b>
          </li>
          <li className={`${s.stamp} ${c.id ? s.okSage : s.todo}`} style={{ rotate: "6deg" }}>
            <span className={s.stampTop}>Government ID</span>
            {c.id ? (
              <b>Checked</b>
            ) : mine && onVerify ? (
              <button type="button" className={s.check} onClick={onVerify}>
                Check my ID
              </button>
            ) : (
              <b>Not yet</b>
            )}
          </li>
          <li className={`${s.stamp} ${s.okAmber}`} style={{ rotate: "-3deg" }}>
            <span className={s.stampTop}>Manali</span>
            <b>{c.plansDone} plans</b>
          </li>
        </ul>
        {banned && (
          <p className={s.banned} role="status">
            Banned
          </p>
        )}
        <p className={s.note}>
          {banned
            ? mine
              ? "A red flag was confirmed. You can ask Vibers Club to review it."
              : "A red flag was confirmed. They cannot join plans or message anyone."
            : "Flags stay private while someone works things out. A passport only shows a flag once it is red, which means a ban."}
        </p>
        <p className={s.mrz} aria-hidden="true">
          {mrz}
          <br />
          {`${no}<${c.since.replace(/\s/g, "").toUpperCase()}<<MANALI`.padEnd(44, "<").slice(0, 44)}
        </p>
      </div>
    </section>
  );
}
