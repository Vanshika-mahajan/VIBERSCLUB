import type { Page } from "@playwright/test";

const question = (page: Page) => page.getByRole("button", { name: /Just looking around/ });

/**
 * Home now opens with the trip question on the first visit. Tests about the rest of
 * Home answer it with "Just looking around" whenever it stands in the way.
 */
export async function lookAroundFirst(page: Page) {
  await page.addLocatorHandler(question(page), async (b) => {
    await b.click();
  });
}

/** for tests that only pass through Home on the way somewhere else */
export async function leaveTheQuestion(page: Page) {
  await page.removeLocatorHandler(question(page));
}
