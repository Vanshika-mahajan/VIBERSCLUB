import type { Metadata } from "next";
import { PhoneClub } from "@/features/phone/PhoneClub";
import { Polished } from "@/features/polish/PolishedHome";

export const metadata: Metadata = { title: "Preview: the club on your phone" };

/**
 * The seven phone templates ARPIT liked (2026-12-20) as one working page: boarding pass, plan posters,
 * who's in town, profile stickers, a chat that starts with a shared job, hold to join, and the night
 * words. A demo only; /preview and /home are unchanged.
 */
export default function PhonePreviewPage() {
  return (
    <Polished>
      <PhoneClub />
    </Polished>
  );
}
