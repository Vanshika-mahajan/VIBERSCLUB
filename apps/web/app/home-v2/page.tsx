import type { Metadata } from "next";
import { HomeV2 } from "@/features/v2/HomeV2";

export const metadata: Metadata = { title: "Home (simplified demo)" };

export default function HomeV2Page() {
  return <HomeV2 />;
}
