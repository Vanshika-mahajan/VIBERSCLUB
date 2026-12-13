import type { Metadata } from "next";
import { Polished } from "@/features/polish/PolishedHome";
import { ProfileSettings } from "@/features/profile/ProfileSettings";

export const metadata: Metadata = { title: "Settings" };

/** the themed settings from /preview, live since 2026-12-13 (ARPIT: "push preview to home") */
export default function SettingsPage() {
  return (
    <Polished>
      <ProfileSettings />
    </Polished>
  );
}
