import { redirect } from "next/navigation";

/** the phone preview lives at /phone now (ARPIT, 2026-12-21); it shows the real /home in a phone */
export default function MovedToPhone() {
  redirect("/phone");
}
