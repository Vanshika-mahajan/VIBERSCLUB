"use client";

import type { ReactNode } from "react";
import { DailyContext } from "./daily";

/** switches Today in the club on for the screens inside it */
export function DailyBox({ children }: { children: ReactNode }) {
  return <DailyContext.Provider value={true}>{children}</DailyContext.Provider>;
}
