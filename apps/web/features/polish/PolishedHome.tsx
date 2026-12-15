"use client";

import { useEffect, type ReactNode } from "react";
import { ClubHome } from "@/features/club/ClubHome";
import { VibeyCheers } from "@/features/vibey3d/moments";
import { PolishContext, useInPreview } from "./polish";

/** the live Home, every feature the same, with the Vibers Connect polish switched on */
export function PolishedHome() {
  return (
    <Polished>
      <ClubHome />
    </Polished>
  );
}

/** any screen with the preview polish switched on (Home, profile, settings) */
export function Polished({ children }: { children: ReactNode }) {
  // lets the top line, which sits outside this page, take the polish too; removed on leaving
  useEffect(() => {
    document.documentElement.dataset.polish = "on";
    return () => {
      delete document.documentElement.dataset.polish;
    };
  }, []);
  // /preview tries the AI-slop pass: arrows only on links that leave the site (see globals.css)
  const preview = useInPreview();
  return (
    <PolishContext.Provider value={true}>
      <div className="vc-polish" data-slop-pass={preview ? "on" : undefined}>
        {children}
        <VibeyCheers />
      </div>
    </PolishContext.Provider>
  );
}
