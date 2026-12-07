import type { Metadata } from "next";
import { PlansScreen } from "@/features/plans/PlansScreen";

export const metadata: Metadata = { title: "Quick plans" };

export default function PlansPage() {
  return <PlansScreen />;
}
