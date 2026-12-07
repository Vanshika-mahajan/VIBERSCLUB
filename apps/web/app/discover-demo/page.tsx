import { redirect } from "next/navigation";

/** the demo of the new Discover is now /discover itself */
export default function DiscoverDemoPage() {
  redirect("/discover");
}
