import type { Metadata } from "next";
import { ProfileHome } from "@/features/profile/ProfileHome";
import { Polished } from "@/features/polish/PolishedHome";

export const metadata: Metadata = { title: "Preview · Your profile" };

/** your profile with personality (ARPIT, 2026-12-09), for review before it goes live */
export default function PreviewProfilePage() {
  return (
    <Polished>
      <ProfileHome />
    </Polished>
  );
}
