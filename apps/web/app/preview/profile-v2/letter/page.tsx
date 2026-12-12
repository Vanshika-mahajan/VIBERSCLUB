import type { Metadata } from "next";
import { Polished } from "@/features/polish/PolishedHome";
import { ProfileLetter } from "@/features/profile-v2/ProfileLetter";

export const metadata: Metadata = { title: "Preview · Profile option B, The Letter" };

/** profile option B (ARPIT, 2026-12-12) */
export default function Page() {
  return (
    <Polished>
      <ProfileLetter />
    </Polished>
  );
}
