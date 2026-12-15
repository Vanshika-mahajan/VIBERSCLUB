import type { Metadata } from "next";
import { PalettePreview } from "@/features/palette/PalettePreview";

export const metadata: Metadata = { title: "Palette preview" };

export default function PalettePreviewPage() {
  return <PalettePreview />;
}
