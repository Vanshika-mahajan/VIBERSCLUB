"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * The bottom-bar demo (ARPIT, 2026-12-21: "make current chapters the bottom bar and current blocks
 * chapters") shows one block of a chapter at a time. A chapter marks its blocks with <Block>; outside
 * the demo nothing asks for a block, so everything shows as before.
 */
const Wanted = createContext<string[] | null>(null);

export function OnlyBlock({ id, children }: { id: string | string[] | null; children: ReactNode }) {
  return <Wanted.Provider value={id === null ? null : Array.isArray(id) ? id : [id]}>{children}</Wanted.Provider>;
}

export const useBlock = () => useContext(Wanted);

export function Block({ id, children }: { id: string | string[]; children: ReactNode }) {
  const want = useBlock();
  const ids = Array.isArray(id) ? id : [id];
  if (want && !ids.some((x) => want.includes(x))) return null;
  return <>{children}</>;
}
