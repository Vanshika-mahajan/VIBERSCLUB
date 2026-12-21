"use client";

import { useSyncExternalStore } from "react";
import { ClubHome } from "@/features/club/ClubHome";
import { BarHome } from "./BarHome";

const PHONE = "(max-width: 767px)";

/** true on a phone-sized screen, null while the page is drawn on the server */
function usePhoneWidth(): boolean | null {
  return useSyncExternalStore(
    (fn) => {
      const m = matchMedia(PHONE);
      m.addEventListener("change", fn);
      return () => m.removeEventListener("change", fn);
    },
    () => matchMedia(PHONE).matches,
    () => null,
  );
}

/**
 * One Home (ARPIT, 2026-12-21): the wide view is the club with its chapter tabs; on a phone the same
 * club runs with the bottom bar (Home, Plans, Events, Vibers, Chats) that was tried at /preview/bar.
 * /phone shows this page inside a phone.
 */
export function HomeByWidth() {
  const phone = usePhoneWidth();
  if (phone === null) return null;
  return phone ? <BarHome /> : <ClubHome opening={false} />;
}
