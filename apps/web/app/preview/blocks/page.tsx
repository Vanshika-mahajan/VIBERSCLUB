import { redirect } from "next/navigation";

/** Experiment: ways to move between a chapter's blocks. The first way opens. */
export default function BlocksPage() {
  redirect("/preview/blocks/row");
}
