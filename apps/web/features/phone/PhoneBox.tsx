"use client";

import type { ReactNode } from "react";
import { PhoneContext } from "./phone";
import s from "./skin.module.css";

/** switches the phone templates on for the screens inside it, and lays their look over every chapter */
export function PhoneBox({ children }: { children: ReactNode }) {
  return (
    <PhoneContext.Provider value={true}>
      <div className={s.skin}>{children}</div>
    </PhoneContext.Provider>
  );
}
