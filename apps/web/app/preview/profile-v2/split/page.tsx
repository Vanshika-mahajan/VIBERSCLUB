import type { Metadata } from "next";
import { Polished } from "@/features/polish/PolishedHome";
import { ProfileSplit } from "@/features/profile-v2/ProfileSplit";

export const metadata: Metadata = { title: "Preview · Profile option C, The Split" };

/** profile option C (ARPIT, 2026-12-12) */
export default function Page() {
  return (
    <Polished>
      <ProfileSplit />
    </Polished>
  );
}
