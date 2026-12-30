import type { Page } from "@playwright/test";
import { expect, login, test } from "../helpers/e2e";

async function createPost(page: Page, text: string) {
  await page.locator(".create_post .ql-editor").fill(text);
  await page.getByRole("combobox").click();
  await page.getByRole("option", { name: "Tips" }).click();
  await page.getByRole("button", { name: "Post", exact: true }).click();
  await expect(page.getByText("post creation success", { exact: true })).toBeVisible();
  // The feed does not refresh by itself after a new post.
  await page.reload();
  return page.locator(".post_single", { hasText: text });
}

test.beforeEach(async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL("/");
});

test("creates a post that appears in the feed", async ({ page }) => {
  const post = await createPost(page, `Cats like boxes ${Date.now()}`);
  await expect(post).toBeVisible();
});

test("likes a post", async ({ page }) => {
  const post = await createPost(page, `Dogs like walks ${Date.now()}`);
  // "UnFollow" shows once the profile has loaded. A like sent before that has
  // no user ID and is lost.
  await expect(page.getByRole("button", { name: "UnFollow" })).toBeVisible();
  await post.getByRole("button", { name: "Like", exact: true }).click();
  await expect(post.getByRole("button", { name: "1 Like" })).toBeVisible();
});
