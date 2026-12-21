"use client";

import { Events } from "./Events";
import { PolishContext } from "@/features/polish/polish";
import { PhoneContext } from "@/features/phone/phone";
import { DailyContext } from "@/features/daily/daily";
import s from "./club.module.css";
import e from "./eventsPage.module.css";

/**
 * The Events page as "See all events" opens it (/events). The phone bottom bar's Events slot shows the
 * same page under the Events clip, without a second title and without Home's folded parts
 * (ARPIT, 2026-12-21: "i want the event same as the event that appears when we click on see all events").
 */
export function EventsPage({ asSection = false }: { asSection?: boolean }) {
  return (
    <div className={`${s.club} ${e.page}`}>
      <header className="mb-10">
        <p className="kicker mb-4">Manali this week</p>
        {/* in the bar the Events clip above already carries the title (ARPIT: "drop the second title") */}
        {!asSection && <h1 className="display text-[2.6rem] leading-[0.92] md:text-[4.6rem]">Events</h1>}
        <div className="mt-4 max-w-xl text-ink2">
          Small plans hosted by Vibers. Free ones are the default; paid hosts collect payment themselves.
        </div>
      </header>
      <PolishContext.Provider value={false}>
        <PhoneContext.Provider value={false}>
          <DailyContext.Provider value={false}>
            <Events />
          </DailyContext.Provider>
        </PhoneContext.Provider>
      </PolishContext.Provider>
    </div>
  );
}
