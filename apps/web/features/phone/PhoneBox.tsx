"use client";

import type { ReactNode } from "react";
import { PhoneContext } from "./phone";

/** switches the phone templates on for the screens inside it */
export function PhoneBox({ children }: { children: ReactNode }) {
  return <PhoneContext.Provider value={true}>{children}</PhoneContext.Provider>;
}
