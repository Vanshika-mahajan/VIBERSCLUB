"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FlagSheet } from "@/features/trust/FlagSheet";
import { PlacesStep } from "./PlacesStep";
import { PlansStep } from "./PlansStep";
import { StaySafe } from "@/features/trust/StaySafe";
import { WhosHere } from "./WhosHere";
import { YourDates } from "./YourDates";
import s from "./v2.module.css";

/** the journey, in the order a Viber lives it */
const steps = [
  { id: "dates", label: "Your dates" },
  { id: "here", label: "Who's here" },
  { id: "plans", label: "Plans" },
  { id: "places", label: "Places" },
  { id: "safe", label: "Stay safe" },
] as const;
type StepId = (typeof steps)[number]["id"];
const isStep = (x: string): x is StepId => steps.some((t) => t.id === x);

/**
 * The simplified Home (ARPIT, 2026-12-09; demo at /home-v2): one screen that says the idea, then the
 * journey in five numbered steps, one at a time. The open step lives in the hash (/home-v2#plans).
 */
export function HomeV2() {
  const [step, setStep] = useState<StepId>("dates");
  const [flag, setFlag] = useState<{ spot?: string } | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1);
      if (isStep(h)) setStep(h);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const go = useCallback((id: StepId) => {
    setStep(id);
    history.replaceState(null, "", `#${id}`);
    const nav = navRef.current;
    if (nav) window.scrollTo({ top: nav.getBoundingClientRect().top + window.scrollY - 72, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, []);

  const i = steps.findIndex((t) => t.id === step);
  const next = () => go(steps[Math.min(steps.length - 1, i + 1)].id);
  const openFlag = (spot?: string) => setFlag({ spot });

  return (
    <div>
      <section className={s.hero} aria-labelledby="v2-title">
        <div className={s.heroText}>
          <p className="kicker">Vibers Club · Manali</p>
          <h1 id="v2-title" className={`display ${s.title}`}>
            Set your dates.
            <br />
            See who&apos;s here.
            <br />
            <span className="accent-word">Start small.</span>
          </h1>
          <p className={s.lede}>
            Vibers Club shows you who is in Manali on the same days as you, so you can meet before you arrive. A friendship can start with something as small as splitting the cab from the bus stand.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" className="btn" onClick={() => go("dates")}>
              Set your dates <span className="arrow" aria-hidden="true">→</span>
            </button>
            <button type="button" className="btn-ghost" onClick={() => go("safe")}>
              How we keep you safe
            </button>
          </div>
        </div>
        <div className={s.picture} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- ARPIT's painted scene and Vibers */}
          <img src="/home/scene.webp" alt="" className={s.scene} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/home/viber-boy.webp" alt="" className={s.boy} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/home/viber-girl.webp" alt="" className={s.girl} />
        </div>
      </section>

      <nav ref={navRef} className={s.steps} aria-label="Your journey">
        <ol>
          {steps.map((t, n) => (
            <li key={t.id}>
              <button type="button" aria-current={t.id === step ? "step" : undefined} data-done={n < i || undefined} onClick={() => go(t.id)}>
                <span className={s.num}>{n + 1}</span>
                <span className={s.label}>{t.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className={s.panel}>
        {step === "dates" && <YourDates onNext={next} />}
        {step === "here" && <WhosHere onNext={next} />}
        {step === "plans" && <PlansStep onNext={next} onFlag={openFlag} />}
        {step === "places" && <PlacesStep onNext={next} onFlag={openFlag} />}
        {step === "safe" && <StaySafe step onFlag={() => openFlag()} />}
      </div>

      <footer className="mt-20 flex flex-wrap justify-between gap-3 border-t border-ink pt-5 text-sm">
        <span className="text-muted">A demo with sample people. Nothing here is real yet.</span>
        <Link href="/intro" className="link">
          Watch the intro
        </Link>
      </footer>

      {flag && <FlagSheet spot={flag.spot} onClose={() => setFlag(null)} />}
    </div>
  );
}
