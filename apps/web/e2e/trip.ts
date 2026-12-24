import type { Page } from "@playwright/test";

const question = (page: Page) => page.getByRole("button", { name: /Just looking around|Show me what.s on/ });

/**
 * Home opens with the start question on the first visit. Tests about the rest of Home
 * skip it ("Show me what's on" since the place-first start, 2026-12-24) whenever it stands in the way.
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
