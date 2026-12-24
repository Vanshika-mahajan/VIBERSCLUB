import { expect, test } from "@playwright/test";
import { lookAroundFirst } from "./trip";

test.beforeEach(async ({ page }) => {
  await lookAroundFirst(page);
});

test("home shows API OK from the real API", async ({ page }) => {
  await page.goto("/home");
  await expect(page.getByRole("heading", { name: /Spaces for curious people/, level: 1 })).toBeVisible();
  await expect(page.getByText("API OK")).toBeVisible();
});

const CONTENTS = ["Your vibe", "Quick plans", "Vibers like you", "This week", "Day plans", "Events", "Explore", "Stay safe"];

test("the contents list the chapters of Home, I to VII, open them as tabs, and follow every page", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "phones hide the contents list; the bar of five test covers them");
  // opens five chapters (the sphere, the clips) and two pages: slow when the suite runs side by side
  test.slow();
  // Home shows its own row of chapter tabs, so the docked contents are checked from another page
  await page.goto("/events");
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const name of CONTENTS) await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  await expect(nav.getByRole("link")).toHaveCount(CONTENTS.length);
  // a chapter in the contents opens its tab on Home (the contents then step aside for the tabs)
  await nav.getByRole("link", { name: "Vibers like you", exact: true }).click();
  await expect(page).toHaveURL(/\/home#vibers-like-you$/);
  await expect(page.locator("#vibers-like-you")).toBeInViewport({ timeout: 8000 });
  const tabs = page.getByRole("tablist", { name: "Chapters of Home" });
  await expect(tabs.getByRole("tab", { name: /Vibers like you/ })).toHaveAttribute("aria-selected", "true");
  // Discover lives inside it now (ARPIT, 2026-12-09)
  await expect(page.getByRole("heading", { name: "Vibers like you, anywhere" }).first()).toBeVisible();
  // the tabs open the others, one chapter at a time
  for (const [label, id] of [
    ["Events", "events"],
    ["Explore", "explore"],
  ] as const) {
    await tabs.getByRole("tab", { name: new RegExp(label) }).click();
    await expect(page).toHaveURL(new RegExp(`/home#${id}$`));
    await expect(page.locator(`#${id}`)).toBeInViewport({ timeout: 8000 });
    await expect(page.locator("#vibers-like-you")).toHaveCount(0);
  }
  // each chapter ends with the way on to the others (from Your vibe, the shortest chapter, whose
  // tiles are not pushed about by pictures still loading above them)
  await tabs.getByRole("tab", { name: /Your vibe/ }).click();
  await page.getByRole("navigation", { name: "More in the club" }).getByRole("link", { name: /This week/ }).click();
  await expect(page).toHaveURL(/\/home#this-week$/);
  await expect(tabs.getByRole("tab", { name: /This week/ })).toHaveAttribute("aria-selected", "true");
  // each still has its own page, where its line in the contents is the current page
  await page.goto("/events");
  // (phones hide the docked list; the bar of five takes its place)
  if (page.viewportSize()!.width > 760) await expect(nav.getByRole("link", { name: "Events", exact: true })).toHaveAttribute("aria-current", "page");
  // the wordmark goes back to Home
  await page.getByRole("link", { name: "Vibers Club" }).click();
  await expect(page).toHaveURL(/\/home/);
});

test("on phones Home runs with the bottom bar: Plans, Events, Vibers and Chats", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "phones only");
  // other pages keep the bar of five; its Plans opens Home's bottom bar on Plans (ARPIT, 2026-12-21)
  await page.goto("/events");
  await page.getByRole("navigation", { name: "Shortcuts" }).getByRole("link", { name: "Plans" }).click();
  await expect(page).toHaveURL(/\/home#plans$/);
  // the trip question's pair meet and fade first; wait until the scene has gone
  await expect(page.locator("[class*='globe']")).toHaveCount(0, { timeout: 10000 });
  const bar = page.getByRole("navigation", { name: "Places in the club" });
  await expect(bar.getByRole("button", { name: "Plans" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("tablist", { name: "Plans" }).getByRole("tab", { name: "Quick plans" })).toHaveAttribute("aria-selected", "true");
  await bar.getByRole("button", { name: "Vibers" }).click();
  // with no place picked (the trip question was skipped) the first tab is Popular now (2026-12-22)
  await expect(page.getByRole("tablist", { name: "Vibers" }).getByRole("tab", { name: /On your dates|Popular now/ })).toHaveAttribute("aria-selected", "true");
  await bar.getByRole("button", { name: /^Chats/ }).click();
  await expect(bar.getByRole("button", { name: /^Chats/ })).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Your profile" }).first().click();
  await expect(page.getByRole("heading", { name: "Riya", level: 1 })).toBeVisible();
});

test("on Home the contents sit centred, dock in the corner on scroll, and come back at the top", async ({ page }, info) => {
  // on phones the bar of five along the foot takes the place of the docked strip (2026-12-19)
  test.skip(info.project.name === "phone", "phones dock the bar of five instead");
  // the opening with the centred contents is the classic Home now; /home opens on the trip and the tabs
  await page.goto("/home-classic");
  const list = page.getByRole("navigation", { name: "Main" }).getByRole("list");
  const viewport = page.viewportSize()!;
  const centreX = async () => {
    const b = (await list.boundingBox())!;
    return b.x + b.width / 2;
  };
  // centred in the frame
  expect(Math.abs((await centreX()) - viewport.width / 2)).toBeLessThan(40);
  await page.evaluate(() => window.scrollTo(0, 600));
  // docked: bottom left (on a phone, a strip along the foot of the screen)
  await expect.poll(async () => (await list.boundingBox())!.x).toBeLessThan(40);
  await expect.poll(async () => { const b = (await list.boundingBox())!; return b.y + b.height; }).toBeGreaterThan(viewport.height - 80);
  // back at the very top, it flies back into the frame
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(async () => Math.abs((await centreX()) - viewport.width / 2)).toBeLessThan(40);
});

test("a chapter in the contents opens its tab on Home", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "phones hide the contents list; the bar of five test covers them");
  await page.goto("/events");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "This week", exact: true }).click();
  await expect(page.locator("#this-week")).toBeInViewport({ timeout: 8000 });
  await expect(page).toHaveURL(/#this-week$/);
});

test("your initial opens your profile; the gear opens settings", async ({ page }) => {
  await page.goto("/home");
  await page.getByRole("link", { name: "Your profile" }).first().click();
  await expect(page.getByRole("heading", { name: "Riya", level: 1 })).toBeVisible();
  // albums and posts live in chapter III, Posts (profile option A, 2026-12-13)
  await page.getByRole("tab", { name: /Posts/ }).click();
  await expect(page.getByRole("heading", { name: "Albums" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Posts/ })).toBeVisible();
  await expect(page.getByText("Only you can see this")).toBeVisible();
  await page.getByRole("link", { name: "Settings" }).first().click();
  for (const h of ["Your profile", "YOUR VIBE LINE", /WHAT'S YOUR VIBE/, "LOOKING FOR", "PRIVACY AND SAFETY"])
    await expect(page.getByRole("heading", { name: h }).first()).toBeVisible();
});

test("the bell on Home holds notifications and chats", async ({ page }, info) => {
  // on phones the bell is Chats in the bar of five along the foot (2026-12-19)
  const phone = info.project.name === "phone";
  // on a phone, Home's Chats is in its bottom bar and opens the inbox in place (2026-12-21)
  const bar = page.getByRole("navigation", { name: "Places in the club" });
  // a Viber with a place: someone with none sees a quiet inbox and no badge (2026-12-22)
  await page.addInitScript(() => localStorage.setItem("vibers.trip.v1", JSON.stringify({ place: "Manali" })));
  await page.goto("/events/sunrise-jogini");
  await page.getByRole("button", { name: "Join", exact: true }).click();
  await page.goto("/home");
  const bell = phone ? bar.getByRole("button", { name: /Chats, \d+ new/ }) : page.getByRole("link", { name: /Chats and notifications, \d+ new/ });
  await bell.click();
  // on a phone, notifications are their own tab beside Chats (ARPIT, 2026-12-24)
  if (phone) await page.getByRole("tab", { name: "Notifications" }).click();
  const notes = page.getByRole("list", { name: "Notifications" });
  await expect(notes.getByText(/wants to connect/).first()).toBeVisible();
  await expect(notes.getByText(/Sunrise walk to Jogini falls is (tomorrow|today)/)).toBeVisible();
  // seen now: the count goes once you have looked
  await page.goto("/home");
  const seen = phone ? bar.getByRole("button", { name: "Chats", exact: true }) : page.getByRole("link", { name: "Chats and notifications" });
  await expect(seen).toBeVisible();
  await seen.click();
  // on a phone the bar's Chats has its own tab row too (Chats, Group chat): the inbox's own tab is the last
  await page.getByRole("tab", { name: "Chats", exact: true }).last().click();
  const group = page.getByRole("link", { name: /Sunrise walk to Jogini falls/ }).filter({ hasText: "Group" });
  await group.first().click();
  await page.getByLabel("Message the group").fill("Bringing a flask of chai");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("Bringing a flask of chai")).toBeVisible();
});

test("the + posts from anywhere: IGNITE THE VIBE", async ({ page }) => {
  await page.goto("/explore");
  await page.getByRole("button", { name: "Post: ignite the vibe" }).click();
  const sheet = page.getByRole("dialog", { name: "Ignite the vibe" });
  await sheet.getByLabel("Your post").fill("Sunset jam at the river tonight, bring a guitar");
  await sheet.getByRole("button", { name: "Post", exact: true }).click();
  await expect(page.getByText(/Posted/).first()).toBeVisible();
  await sheet.getByRole("button", { name: "Close" }).click();
  await page.goto("/profile");
  await page.getByRole("tab", { name: /Posts/ }).click();
  await expect(page.getByText("Sunset jam at the river tonight, bring a guitar")).toBeVisible();
});

test("serves an installable manifest", async ({ request }) => {
  const response = await request.get("/manifest.webmanifest");
  expect(response.ok()).toBe(true);
  expect((await response.json()).name).toBe("Vibers Club");
});

test("an old link into Home opens that chapter's tab", async ({ page }, info) => {
  if (info.project.name === "phone") {
    // a phone: the bottom bar opens on Events
    await page.goto("/home#events");
    const bar = page.getByRole("navigation", { name: "Places in the club" });
    await expect(bar.getByRole("button", { name: "Events" })).toHaveAttribute("aria-current", "page");
    return;
  }
  await page.goto("/home#events");
  await expect(page.getByRole("tablist", { name: "Chapters of Home" }).getByRole("tab", { name: /Events/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#events")).toBeInViewport({ timeout: 8000 });
});
