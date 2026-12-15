"use client";

import { shownOnProfile, type Level } from "@/lib/demo/trust";
import { FlagIcon } from "./bits";
import { usePolish } from "@/features/polish/polish";
import { TrustPassport } from "@/features/polish/TrustPassport";

export type Certificate = {
  name: string;
  phone: boolean;
  id: boolean;
  plansDone: number;
  vibersMet: number;
  since: string;
  /** the real level; the certificate shows only what a profile may show (nothing until red) */
  level: Level;
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** made-up but steady numbers for a sample Viber */
export function sampleCertificate(id: string, name: string): Certificate {
  const h = hash(id);
  const months = ["Mar 2025", "Jun 2025", "Sep 2025", "Jan 2026", "Apr 2026", "Aug 2026"];
  return { name, phone: true, id: h % 5 !== 0, plansDone: 2 + (h % 23), vibersMet: 3 + ((h >>> 5) % 40), since: months[(h >>> 9) % months.length], level: "none" };
}

const Row = ({ label, value, ok }: { label: string; value: string; ok?: boolean }) => (
  <div className="flex items-baseline justify-between gap-4 border-t border-line py-2.5 text-sm">
    <dt className="text-ink2">{label}</dt>
    <dd className={`text-right font-semibold ${ok === false ? "text-muted" : ""}`}>
      {ok === true && <span aria-hidden="true">✓ </span>}
      {value}
    </dd>
  </div>
);

/**
 * The trust certificate on a profile: what has been checked and what the person has done in the club.
 * Flags stay private until one is red; then the certificate says Banned (with Appeal for the person).
 */
export function TrustCertificate({ c, mine = false, onVerify }: { c: Certificate; mine?: boolean; onVerify?: () => void }) {
  // on /preview it is a passport (ARPIT, 2026-12-09)
  if (usePolish()) return <TrustPassport c={c} mine={mine} onVerify={onVerify} />;
  return <Plain c={c} mine={mine} onVerify={onVerify} />;
}

function Plain({ c, mine = false, onVerify }: { c: Certificate; mine?: boolean; onVerify?: () => void }) {
  const shown = shownOnProfile(c.level);
  const banned = shown === "red";
  return (
    <section aria-label={`Trust certificate of ${c.name}`} className={`border-2 p-5 ${banned ? "border-[#B3261E]" : "border-ink"}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="kicker">Trust certificate</p>
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
          <circle cx="17" cy="17" r="15" fill="none" stroke="#2A1B13" strokeWidth="1.5" />
          <circle cx="17" cy="17" r="11" fill="none" stroke="#2A1B13" strokeWidth="0.8" strokeDasharray="2 2" />
          <path d="M11.5 17.5l3.5 3.5 7.5-8" fill="none" stroke="#2A1B13" strokeWidth="2" />
        </svg>
      </div>
      <p className="mt-1 font-display text-[1.5rem] leading-tight font-bold tracking-[-0.02em]">{c.name}</p>
      {banned ? (
        <div className="mt-4 flex items-start gap-3 bg-[#B3261E] p-4 text-ivory">
          <FlagIcon level="red" size={22} />
          <div>
            <p className="font-semibold">Banned from Vibers Club</p>
            <p className="mt-1 text-sm">A red flag was confirmed. {mine ? "You can ask Vibers Club to review it." : "They cannot join plans or message anyone."}</p>
            {mine && (
              <button type="button" className="btn-ghost btn-sm mt-3 border-ivory text-ivory">
                Appeal
              </button>
            )}
          </div>
        </div>
      ) : null}
      <dl className="mt-4">
        <Row label="Phone number" value={c.phone ? "Checked" : "Not yet"} ok={c.phone} />
        <div className="flex items-baseline justify-between gap-4 border-t border-line py-2.5 text-sm">
          <dt className="text-ink2">Government ID</dt>
          <dd className="text-right font-semibold">
            {c.id ? (
              <>
                <span aria-hidden="true">✓ </span>Checked
              </>
            ) : mine && onVerify ? (
              <button type="button" className="link" onClick={onVerify}>
                Check my ID
              </button>
            ) : (
              <span className="text-muted">Not yet</span>
            )}
          </dd>
        </div>
        <Row label="Plans done" value={String(c.plansDone)} />
        <Row label="Vibers met" value={String(c.vibersMet)} />
        <Row label="Member since" value={c.since} />
        {!banned && <Row label="Red flags" value="None" ok />}
      </dl>
      {!banned && <p className="mt-3 text-xs text-muted">Flags stay private while someone works things out. A profile only shows a flag once it is red, which means a ban.</p>}
    </section>
  );
}
