import type { Metadata } from "next";
import { ClubHome } from "@/features/club/ClubHome";
import { DailyBox } from "@/features/daily/DailyBox";
import { Polished } from "@/features/polish/PolishedHome";

export const metadata: Metadata = { title: "Preview: today in the club" };

/**
 * The preview Home with Today in the club on top of Your vibe (ARPIT, 2026-12-19: ideas from the best
 * apps, made our own, so Vibers have a reason to open the club every day). Everything else is /preview.
 */
export default function DailyPreviewPage() {
  return (
    <Polished>
      <DailyBox>
        <ClubHome />
      </DailyBox>
    </Polished>
  );
}
