"use client";

import { useEffect } from "react";
import { ClubHome } from "@/features/club/ClubHome";
import { PolishContext } from "./polish";

/** the live Home, every feature the same, with the Vibers Connect polish switched on */
export function PolishedHome() {
  // lets the top line, which sits outside this page, take the polish too; removed on leaving
  useEffect(() => {
    document.documentElement.dataset.polish = "on";
    return () => {
      delete document.documentElement.dataset.polish;
    };
  }, []);
  return (
    <PolishContext.Provider value={true}>
      <div className="vc-polish">
        <ClubHome />
      </div>
    </PolishContext.Provider>
  );
}
