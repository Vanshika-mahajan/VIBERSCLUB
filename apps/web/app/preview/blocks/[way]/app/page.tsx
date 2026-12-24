import type { Metadata } from "next";
import { Suspense } from "react";
import { WaysHome } from "@/features/blocks/WaysHome";
import { WAYS } from "@/features/blocks/wayList";

export const metadata: Metadata = { title: "Home" };

export function generateStaticParams() {
  return Object.keys(WAYS).map((way) => ({ way }));
}

async function Club({ params }: { params: Promise<{ way: string }> }) {
  const { way } = await params;
  return <WaysHome way={way} />;
}

/** The club inside the /preview/blocks phone: /home, with the chosen way for a chapter's blocks */
export default function WayAppPage(props: PageProps<"/preview/blocks/[way]/app">) {
  return (
    <Suspense>
      <Club params={props.params} />
    </Suspense>
  );
}
