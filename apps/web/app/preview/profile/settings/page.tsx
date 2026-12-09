import type { Metadata } from "next";
import { ProfileSettings } from "@/features/profile/ProfileSettings";
import { Polished } from "@/features/polish/PolishedHome";

export const metadata: Metadata = { title: "Preview · Settings" };

/** settings with personality (ARPIT, 2026-12-09), for review before it goes live */
export default function PreviewSettingsPage() {
  return (
    <Polished>
      <ProfileSettings />
    </Polished>
  );
}
