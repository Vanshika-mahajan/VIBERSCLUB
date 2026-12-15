import type { Metadata } from "next";
import { Polished } from "@/features/polish/PolishedHome";
import { ProfileV2 } from "@/features/profile-v2/ProfileV2";

export const metadata: Metadata = { title: "Preview · Profile, reimagined" };

/** the profile as a magazine feature (ARPIT, 2026-12-12), next to /preview/profile until one is picked */
export default function PreviewProfileV2Page() {
  return (
    <Polished>
      <ProfileV2 />
    </Polished>
  );
}
