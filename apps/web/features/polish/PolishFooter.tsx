"use client";

import { HealthStatus } from "@/components/HealthStatus";
import { usePhone } from "@/features/phone/phone";
import { VIBERS_CONNECT_URL } from "@/features/events/VibersConnect";
import { homeTabs } from "@/features/home/tabs/sections";
import s from "./polish.module.css";
import { Vibey } from "./Vibey";

/** a footer like Vibers Connect's: a picture band with a two-tone line, big "+" links, a hairline bottom bar */
export function PolishFooter({ onOpen }: { onOpen: (id: (typeof homeTabs)[number]["id"]) => void }) {
  // the phone preview uses a photo of its own, not a chapter clip again (ARPIT, 2026-12-20)
  const phone = usePhone();
  return (
    <footer className="vc-bleed mt-24 bg-espresso text-ivory" data-tone="dark">
      <div className={s.footBand}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={phone ? "/phone/photos/footer.webp" : "/home/sections/day-plans-clouds.webp"} alt="" loading="lazy" />
        <p className={s.footLine}>
          Find your stay. Find your
          <br />
          trails. <span>Find your people.</span>
        </p>
      </div>
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1fr_1.3fr_1fr] md:px-10">
        <div>
          {/* the logo as it is (ivory block, espresso letters on the dark band) */}
          <span style={{ color: "var(--logo-light)" }} aria-label="Vibers Club" role="img">
            <span className="vc-logo" aria-hidden="true">
              <b>VIBERS</b>
              <span>CLUB</span>
            </span>
          </span>
          <p className="mt-5 max-w-xs text-sm text-ivory/75">A Vibers Connect community, made in Manali.</p>
          <Vibey scene="wave" says="Bye for now. See you at the next plan." size={140} className={s.footVibey} />
        </div>
        <nav aria-label="The club">
          <p className={s.smallHead}>The club</p>
          <ul className={s.bigLinks}>
            {homeTabs.map((t) => (
              <li key={t.id}>
                <a
                  href={`#${t.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpen(t.id);
                  }}
                >
                  {t.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-10">
          <nav aria-label="Vibers Connect">
            <p className={s.smallHead}>Vibers Connect</p>
            <ul className="m-0 list-none space-y-2 p-0 text-sm">
              {["Explore stays", "List your property"].map((label) => (
                <li key={label}>
                  <a href={VIBERS_CONNECT_URL} target="_blank" rel="noopener noreferrer" className="underline decoration-transparent underline-offset-4 hover:decoration-current">
                    {label} <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className={s.smallHead}>More</p>
            <ul className="m-0 list-none space-y-2 p-0 text-sm">
              <li>
                <a href="/intro" className="underline decoration-transparent underline-offset-4 hover:decoration-current">
                  Watch the intro
                </a>
              </li>
              <li>
                <a href="/profile" className="underline decoration-transparent underline-offset-4 hover:decoration-current">
                  Your profile
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className={`${s.bottomBar} text-ivory/80`}>
        <span>© All rights reserved. Vibers Connect Pvt. Ltd., 2026. Design preview: every Viber here is a fictional sample.</span>
        <span className="flex items-start gap-2">
          <HealthStatus label="Status" />
        </span>
      </div>
    </footer>
  );
}
