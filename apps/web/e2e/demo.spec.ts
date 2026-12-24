import { expect, test } from "@playwright/test";
import { lookAroundFirst } from "./trip";

test.beforeEach(async ({ page }) => {
  // sample photos come from a CDN; keep tests independent of the network
  await page.route("**/images.pexels.com/**", (r) => r.abort());
  // a phone's "Message" opens Home's Chats tab, under the start on a first visit (2026-12-24)
  await lookAroundFirst(page);
});

test("the pitch journey: vibe → discover → connect → chat → RSVP", async ({ page, isMobile }) => {
  // example thoughts (and "Use my vibe") hide on short laptop screens to keep the sphere clear
  if (!isMobile) await page.setViewportSize({ width: 1280, height: 900 });
  // 1. write a vibe in your profile settings; the chips follow as you type
  await page.goto("/profile/settings");
  const vibe = page.getByLabel(/what are you here for/);
  await vibe.fill("Yoga and hot springs in Vashisht, people to trek with");
  await expect(page.getByLabel("What we read from your vibe").getByText("#Yoga")).toBeVisible();
  await page.getByRole("button", { name: "Save vibe" }).click();
  await expect(page.getByText(/Vibe saved/)).toBeVisible();

  // 2. Discover: Vibers on your dates, no swiping
  await page.goto("/discover");
  await expect(page.getByRole("heading", { name: /Here when you are|Here this week/ })).toBeVisible();

  // 3. Meera accepts straight away in the demo: a small first step connects, then Message
  await page.getByRole("button", { name: / with Meera$/ }).first().click();
  await page.getByRole("link", { name: "Message Meera" }).first().click();

  // 4. chat opens only because you're connected
  await expect(page.getByRole("heading", { name: "Meera Kapoor", level: 1 })).toBeVisible();
  await page.getByRole("textbox", { name: /Message Meera/ }).fill("Hot springs tomorrow morning?");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("Hot springs tomorrow morning?")).toBeVisible();

  // 5. join an event, and the full one puts you on the waitlist
  await page.goto("/events/sunrise-jogini");
  await page.getByRole("button", { name: "Join", exact: true }).click();
  await expect(page.getByText("You're going.", { exact: true })).toBeVisible();
  await page.goto("/events/hampta-pass");
  await page.getByRole("button", { name: "Join waitlist" }).click();
  await expect(page.getByText("You're on the waitlist.", { exact: true })).toBeVisible();

  // 6. it all survives a reload, and shows on your profile
  await page.goto("/profile");
  const plans = page.getByRole("listbox", { name: "Your plans" });
  await expect(plans.getByRole("option", { name: /Sunrise walk to Jogini falls/ })).toBeVisible();
  await expect(plans.getByRole("option", { name: /Hampta Pass/ })).toContainText("Waitlist");
  await page.goto("/chats");
  await expect(page.getByRole("link", { name: /Meera Kapoor/ })).toContainText("Hot springs tomorrow morning?");
});

test("host an event, then find it on Events", async ({ page }) => {
  await page.goto("/events");
  await page.getByRole("link", { name: "Host an event" }).click();
  await page.getByRole("button", { name: "Publish event" }).click();
  await expect(page.getByText(/at least 4 characters/)).toBeVisible();
  await page.getByLabel(/^Title/).fill("Sunset at Lamadugh");
  await page.getByLabel(/^Venue/).selectOption("The Slow Pine");
  await page.getByLabel(/^Description/).fill("An easy day hike to Lamadugh for the sunset. #goldenhour");
  await expect(page.getByText("#goldenhour", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Publish event" }).click();
  await expect(page.getByRole("heading", { name: "Sunset at Lamadugh", level: 1 })).toBeVisible();
  await expect(page.getByText("You're hosting this.")).toBeVisible();
  await page.getByRole("link", { name: "← All events" }).click();
  await expect(page.getByRole("link", { name: /Sunset at Lamadugh/ })).toBeVisible();
});

test("block someone from a chat and they disappear", async ({ page }, info) => {
  await page.goto("/chats?with=tashi");
  await page.getByRole("button", { name: "Block" }).click();
  await page.getByRole("button", { name: "Confirm block" }).click();
  // a phone shows the list in Home's Chats tab (2026-12-24)
  if (info.project.name === "phone") await expect(page.getByRole("tab", { name: /^Chats \(/ })).toBeVisible();
  else await expect(page.getByRole("heading", { name: "What's new", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: /Tashi/ })).toHaveCount(0);
});
