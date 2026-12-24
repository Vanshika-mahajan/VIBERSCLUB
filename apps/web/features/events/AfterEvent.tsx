"use client";

import { useState } from "react";
import type { DemoEvent } from "@/lib/demo/data";
import { eventDate } from "@/lib/demo/people";
import { StayInTouch } from "@/features/plans/StayInTouch";

/**
 * For a Viber who went: once the event ends, "Stay in touch?" (ARPIT, 2026-12-24, after any plan or event).
 * Before it ends, one line says it is coming, with a demo link to see it now (like the host's reviews).
 */
export function AfterEvent({ e, today }: { e: DemoEvent; today: Date }) {
  const ends = eventDate(e, today).getTime() + e.durationHours * 3_600_000;
  const [preview, setPreview] = useState(false);
  if (ends < today.getTime() || preview) return <StayInTouch id={`event-${e.id}`} people={[e.hostId, ...e.goingIds]} photo={e.photoUrl} />;
  return (
    <p className="mt-8 border-t-2 border-ink pt-5 text-sm text-ink2">
      After the event, you can pick who you&apos;d like to see again. A chat opens only if they pick you too.{" "}
      <button type="button" className="link" onClick={() => setPreview(true)}>
        Demo: see it as after the event
      </button>
    </p>
  );
}
