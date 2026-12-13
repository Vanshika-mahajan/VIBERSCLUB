import type { Metadata } from "next";
import { ProfileV2 } from "@/features/profile-v2/ProfileV2";

export const metadata: Metadata = { title: "Your profile" };

/** your profile as a magazine feature (option A, ARPIT picked it on 2026-12-13) */
export default function ProfilePage() {
  return <ProfileV2 />;
}
