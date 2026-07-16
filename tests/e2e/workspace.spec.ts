import { expect, test } from "@playwright/test";
import path from "node:path";

test("creates and searches a local workspace page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("application", { name: "Notion Local" })).toBeVisible();
  await page.getByRole("button", { name: "New page" }).click();
  await page.getByLabel("Page title").fill("Weekly planning");
  await page.keyboard.press("Control+K");
  await page.getByRole("textbox", { name: "Search" }).fill("Weekly planning");
  await expect(page.getByRole("dialog", { name: "Search workspace" }).getByRole("button", { name: /Weekly planning/ })).toBeVisible();
});

test("adds a simple table and image block", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("application", { name: "Notion Local" })).toBeVisible();
  await page.getByRole("button", { name: "New page" }).click();
  await page.getByLabel("Page title").fill("Files and tables");
  await page.getByRole("button", { name: "+ Add block" }).click();
  const emptyBlock = page.locator("textarea.text-block").last();
  await emptyBlock.fill("/");
  await page.getByRole("button", { name: /Simple table/ }).click();
  await page.locator(".simple-table input").first().fill("Metric");
  await expect(page.locator(".simple-table input").first()).toHaveValue("Metric");
  await page.getByRole("button", { name: "+ Add block" }).click();
  await page.locator("textarea.text-block").last().fill("/");
  await page.getByRole("button", { name: /Image/ }).click();
  await page.locator("input[type=file]").setInputFiles(path.resolve("../assets/avatar.png"));
  await expect(page.locator(".image-preview")).toBeVisible();
});
