import type { Metadata } from "next";
import { VibeyViewer } from "@/features/vibey3d/VibeyViewer";

export const metadata: Metadata = { title: "Vibey in 3D", robots: { index: false } };

/** A review bench for the 3D Vibey: turn it, try the poses, download the .glb. Not linked yet. */
export default function Vibey3DPage() {
  return <VibeyViewer />;
}
