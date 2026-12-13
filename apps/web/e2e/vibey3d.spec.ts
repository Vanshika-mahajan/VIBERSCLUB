import { expect, test } from "@playwright/test";

/** The 3D Vibey bench: it draws, poses switch, and the .glb downloads with its animations. */
test("Vibey turns, poses and downloads", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/vibey-3d");
  await expect(page.getByRole("heading", { name: "Vibey in 3D" })).toBeVisible();
  await expect(page.getByRole("img", { name: /Vibey in 3D/ })).toBeVisible();

  const winter = page.getByRole("button", { name: "Winter" });
  await winter.click();
  await expect(winter).toHaveAttribute("aria-pressed", "true");

  const wave = page.getByRole("button", { name: "Wave" });
  await wave.click();
  await expect(wave).toHaveAttribute("aria-pressed", "true");

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download .glb" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("vibey-winter.glb");
  const path = await download.path();
  const { readFileSync } = await import("node:fs");
  const buf = readFileSync(path!);
  expect(buf.subarray(0, 4).toString()).toBe("glTF");
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString());
  expect(gltf.animations.map((a: { name: string }) => a.name)).toEqual(["hello", "wave", "cheer", "sit", "think", "laptop", "read", "coffee", "map", "sleepy", "photo", "coconut", "paint", "graduate", "campfire", "bedtime"]);
  const names = gltf.nodes.map((n: { name: string }) => n.name);
  for (const joint of ["Vibey", "head", "arm_L", "arm_R", "elbow_R", "leg_L", "headphones", "beanie", "scarf", "prop_laptop"]) expect(names).toContain(joint);
  expect(errors).toEqual([]);
});
