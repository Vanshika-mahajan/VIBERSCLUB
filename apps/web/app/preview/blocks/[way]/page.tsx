import type { Metadata } from "next";
import { Suspense } from "react";
import { WaysFrame } from "@/features/blocks/WaysFrame";
import { WAYS } from "@/features/blocks/wayList";

export const metadata: Metadata = { title: "Blocks as chapters (experiment)" };

export function generateStaticParams() {
  return Object.keys(WAYS).map((way) => ({ way }));
}

async function Frame({ params }: { params: Promise<{ way: string }> }) {
  const { way } = await params;
  return <WaysFrame way={way} />;
}

/** /preview/blocks/<way>: the phone club with a chapter's blocks handled one way (ARPIT, 2026-12-22) */
export default function WayPage(props: PageProps<"/preview/blocks/[way]">) {
  return (
    <Suspense>
      <Frame params={props.params} />
    </Suspense>
  );
}
