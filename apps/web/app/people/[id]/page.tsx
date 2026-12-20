import type { Metadata } from "next";
import { Suspense } from "react";
import { vibers } from "@/features/phone/data";
import { PhoneProfile } from "@/features/phone/PhoneProfile";

export const metadata: Metadata = { title: "Viber" };

export function generateStaticParams() {
  return vibers.map((v) => ({ id: v.id }));
}

async function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PhoneProfile id={id} />;
}

export default function PersonPage(props: PageProps<"/people/[id]">) {
  return (
    <Suspense fallback={<p className="text-muted">Loading profile…</p>}>
      <Profile params={props.params} />
    </Suspense>
  );
}
