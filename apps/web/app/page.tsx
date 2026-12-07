import { redirect } from "next/navigation";

/**
 * The site opens straight on Home (ARPIT, 2026-12-07): the painted intro was heavy (about 10 MB) and
 * stood between visitors and the club. It lives on at /intro. To make it the first page again, render
 * <PaintedIntro /> from "@/features/film/PaintedIntro" here instead of redirecting.
 */
export default function FirstPage() {
  redirect("/home");
}
