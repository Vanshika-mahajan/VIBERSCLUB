import type { Metadata } from "next";
import { Polished } from "@/features/polish/PolishedHome";
import { ProfileAlbum } from "@/features/profile-v2/ProfileAlbum";

export const metadata: Metadata = { title: "Preview · Profile option D, The Album" };

/** profile option D (ARPIT, 2026-12-12) */
export default function Page() {
  return (
    <Polished>
      <ProfileAlbum />
    </Polished>
  );
}
