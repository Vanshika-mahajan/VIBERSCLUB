import type { Metadata } from "next";
import { Suspense } from "react";
import { ViberProfile } from "@/features/trust/ViberProfile";
import { vibers } from "@/lib/demo/people";

export const metadata: Metadata = { title: "Viber (simplified demo)" };

export function generateStaticParams() {
  return vibers.map((v) => ({ id: v.id }));
}

async function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ViberProfile id={id} />;
}

export default function ViberV2Page(props: PageProps<"/home-v2/vibers/[id]">) {
  return (
    <Suspense fallback={<p className="text-muted">Loading profile…</p>}>
      <Profile params={props.params} />
    </Suspense>
  );
}
