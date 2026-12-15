import type { Metadata } from "next";
import { Polished } from "@/features/polish/PolishedHome";
import { ProfileV2 } from "@/features/profile-v2/ProfileV2";

export const metadata: Metadata = { title: "Preview · Your profile" };

/** the decided profile layout, option A (ARPIT, 2026-12-13: keep it instead of the passport profile) */
export default function PreviewProfilePage() {
  return (
    <Polished>
      <ProfileV2 />
    </Polished>
  );
}
