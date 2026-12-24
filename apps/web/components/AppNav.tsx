"use client";

import { usePathname } from "next/navigation";
import { Contents } from "@/components/contents/Contents";
import { TopBar } from "@/components/TopBar";
import { PhoneTabBar } from "@/components/PhoneTabBar";
import { ClubPalette } from "@/features/palette/PaletteSwitcher";
import { isFullScreen } from "@/lib/nav";

/**
 * The club's navigation on every screen: the contents (centred at the top of Home, then docked in the
 * corner) and the top line with the wordmark, + Post and your initial (with the bell on Home).
 */
export function AppNav() {
  const pathname = usePathname();
  if (isFullScreen(pathname)) return null;
  return (
    <>
      <TopBar />
      {/* the simplified Home demo has its own five steps instead of the contents */}
      {/* on the /preview Home (Club now, 2026-12-19) its own row of chapters takes the contents' place */}
      {pathname !== "/preview" && !pathname.startsWith("/home-v2") && <Contents />}
      <PhoneTabBar />
      {/* palette trials, /preview only (2026-12-19) */}
      {/* not on the unchosen profile layouts B to D, which keep their own colours */}
      {/* Mela by day, Mela Nights by night: the whole site since 2026-12-21, except the kept classic Home */}
      {!pathname.startsWith("/preview/profile-v2") && !pathname.startsWith("/home-classic") && pathname !== "/palette-preview" && <ClubPalette />}
    </>
  );
}
