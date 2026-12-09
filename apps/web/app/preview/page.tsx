import type { Metadata } from "next";
import { PolishedHome } from "@/features/polish/PolishedHome";

export const metadata: Metadata = { title: "Preview" };

/** Home with the Vibers Connect polish (ARPIT, 2026-12-09), for review before it goes live */
export default function PreviewPage() {
  return <PolishedHome />;
}
