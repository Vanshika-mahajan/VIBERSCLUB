import type { Metadata } from "next";
import { LayoutDemos } from "@/features/daily/Layouts";
import { Polished } from "@/features/polish/PolishedHome";

export const metadata: Metadata = { title: "Preview: chapter layouts" };

/** three chapter layouts side by side for ARPIT to pick from (2026-12-20); a demo only */
export default function LayoutsPage() {
  return (
    <Polished>
      <h1 className="sr-only">Chapter layouts</h1>
      <LayoutDemos />
    </Polished>
  );
}
