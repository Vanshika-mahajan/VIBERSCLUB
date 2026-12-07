import type { Metadata } from "next";
import { OnYourDates } from "@/features/connect/OnYourDates";

export const metadata: Metadata = { title: "Vibers on your dates" };

/** Demo of the new Discover (no swiping). /discover stays as it is until ARPIT approves the swap. */
export default function DiscoverDemoPage() {
  return <OnYourDates />;
}
