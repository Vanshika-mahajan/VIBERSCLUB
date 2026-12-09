"use client";

import { HealthStatus } from "@/components/HealthStatus";
import { VIBERS_CONNECT_URL } from "@/features/events/VibersConnect";
import { homeTabs } from "@/features/home/tabs/sections";

/** a full footer like Vibers Connect's: the mark, a line, link columns, the company and contact */
export function PolishFooter({ onOpen }: { onOpen: (id: (typeof homeTabs)[number]["id"]) => void }) {
  return (
    <footer className="vc-bleed mt-16 bg-espresso text-ivory" data-tone="dark">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
        <div>
          {/* the logo as it is (ivory block, espresso letters on the dark band) */}
          <span style={{ color: "var(--logo-light)" }} aria-label="Vibers Club" role="img">
            <span className="vc-logo" aria-hidden="true">
              <b>VIBERS</b>
              <span>CLUB</span>
            </span>
          </span>
          <p className="mt-5 max-w-xs font-display text-[1.4rem] leading-[1.1] font-bold tracking-[-0.02em]">
            Find your stay. Find your trails. Find your people.
          </p>
          <p className="mt-3 text-sm text-ivory/75">A Vibers Connect community, made in Manali.</p>
        </div>
        <nav aria-label="The club">
          <p className="text-[0.68rem] font-medium tracking-[0.18em] text-ivory/70 uppercase">The club</p>
          <ul className="m-0 mt-3 list-none space-y-2 p-0 text-sm">
            {homeTabs.map((t) => (
              <li key={t.id}>
                <a
                  href={`#${t.id}`}
                  className="underline decoration-transparent underline-offset-4 hover:decoration-current"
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
        <nav aria-label="Vibers Connect">
          <p className="text-[0.68rem] font-medium tracking-[0.18em] text-ivory/70 uppercase">Vibers Connect</p>
          <ul className="m-0 mt-3 list-none space-y-2 p-0 text-sm">
            {[
              ["Explore stays", VIBERS_CONNECT_URL],
              ["List your property", VIBERS_CONNECT_URL],
              ["Why verified matters", "#safe"],
            ].map(([label, href]) => (
              <li key={label}>
                <a
                  href={href}
                  {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="underline decoration-transparent underline-offset-4 hover:decoration-current"
                  onClick={href === "#safe" ? (e) => (e.preventDefault(), onOpen("safe")) : undefined}
                >
                  {label}
                  {href.startsWith("http") && <span aria-hidden="true"> ↗</span>}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="text-[0.68rem] font-medium tracking-[0.18em] text-ivory/70 uppercase">More</p>
          <ul className="m-0 mt-3 list-none space-y-2 p-0 text-sm">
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
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-ivory/25 px-5 py-5 text-xs text-ivory/75 md:px-10">
        <span>© 2026 Vibers Connect Private Limited. Design preview: every Viber here is a fictional sample.</span>
        <span className="flex items-center gap-2">
          System status <HealthStatus />
        </span>
      </div>
    </footer>
  );
}
