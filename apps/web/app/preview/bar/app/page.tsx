import type { Metadata } from "next";
import { BarHome } from "@/features/bar/BarHome";
import { DailyBox } from "@/features/daily/DailyBox";
import { PhoneBox } from "@/features/phone/PhoneBox";
import { Polished } from "@/features/polish/PolishedHome";

export const metadata: Metadata = { title: "Preview: chapters as the bottom bar (app)" };

/**
 * ARPIT (2026-12-21): "make current chapters to be bottom bar, and current blocks to be chapters".
 * Home, Plans, Events (the highlight, in the middle), Vibers and Chats along the foot; the blocks of
 * each as tabs along the top. Same content as /home; /home is unchanged.
 */
export default function BarDemoPage() {
  return (
    <Polished>
      <DailyBox>
        <PhoneBox>
          <BarHome />
        </PhoneBox>
      </DailyBox>
    </Polished>
  );
}
