import type { Metadata } from "next";
import { PolishedHome } from "@/features/polish/PolishedHome";

export const metadata: Metadata = { title: "Preview, the old tabs" };

/** Home with the Vibers Connect polish (ARPIT, 2026-12-09), kept at /preview/tabs since Club now became the preview Home (2026-12-19) */
export default function PreviewPage() {
  return <PolishedHome />;
}
