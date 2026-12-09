import { NextResponse, type NextRequest } from "next/server";

/**
 * Test and experiment pages (ARPIT, 2026-12-09: they should not be public). Their code stays.
 * Off by default, so local work and the e2e tests still reach them; set HIDE_TEST_PAGES=1 on the
 * public server and each of these redirects to Home. Read at request time, not baked into the build.
 */
export function proxy(request: NextRequest) {
  if (process.env.HIDE_TEST_PAGES !== "1") return NextResponse.next();
  return NextResponse.redirect(new URL("/home", request.url));
}

/** the test pages; a matcher has to be written out in full */
export const config = {
  matcher: ["/camp-demo", "/camp-experiment", "/discover-demo", "/entry-demo", "/film-demo", "/film-experiment", "/home-demo", "/intro-demo", "/lab", "/palette-preview", "/universe"],
};
