"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";

/**
 * The next round, shown only at /preview/home until ARPIT approves it (2026-12-24, "i asked for the demo first"):
 * the new ideas from ARPIT's screens and Mela spread like those screens (html[data-demo="next"] in globals.css).
 */
const NextDemo = createContext(false);

export const useNextDemo = () => useContext(NextDemo);

export function NextDemoBox({ children }: { children: ReactNode }) {
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.demo = "next";
    return () => {
      delete html.dataset.demo;
    };
  }, []);
  return <NextDemo.Provider value={true}>{children}</NextDemo.Provider>;
}
