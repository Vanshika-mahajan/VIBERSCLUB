import type { Metadata } from "next";
import { Polished } from "@/features/polish/PolishedHome";
import { ProfileV2 } from "@/features/profile-v2/ProfileV2";

export const metadata: Metadata = { title: "Your profile" };

/** your profile as a magazine feature (option A, ARPIT picked it on 2026-12-13), with the polish now live */
export default function ProfilePage() {
  return (
    <Polished>
      <ProfileV2 />
    </Polished>
  );
}
