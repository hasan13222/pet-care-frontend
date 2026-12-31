import type { Page } from "@playwright/test";
import { expect, login, test } from "../helpers/e2e";

async function createPost(page: Page, text: string) {
  await page.locator(".create_post .ql-editor").fill(text);
  await page.getByRole("button", { name: "Post", exact: true }).click();
  // The post appears without a reload.
  const post = page.locator(".post_single", { hasText: text });
  await expect(post).toBeVisible();
  return post;
}

test.beforeEach(async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL("/");
});

test("creates a post that appears in the feed", async ({ page }) => {
  await createPost(page, `Cats like boxes ${Date.now()}`);
  await expect(page.locator(".create_post .ql-editor")).toHaveText("");
});

test("keeps spaces, blank lines and lists from the editor", async ({ page }) => {
  const text = `Cats like boxes ${Date.now()}`;
  const editor = page.locator(".create_post .ql-editor");
  await editor.click();
  await page.keyboard.type(text);
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.locator('.create_post .ql-list[value="bullet"]').click();
  await page.keyboard.type("Big ones");
  // The editor must not add a second toolbar.
  await expect(page.locator(".create_post .ql-toolbar")).toHaveCount(1);
  await page.getByRole("button", { name: "Post", exact: true }).click();

  const post = page.locator(".post_single", { hasText: text });
  await expect(post).toBeVisible();
  const html = await post.locator(".post_body").innerHTML();
  expect(html).toContain(`<p>${text}</p><p><br></p><ul><li>Big ones</li></ul>`);
});

test("likes a post", async ({ page }) => {
  const post = await createPost(page, `Dogs like walks ${Date.now()}`);
  // "UnFollow" shows once the profile has loaded. A like sent before that has
  // no user ID and is lost.
  await expect(page.getByRole("button", { name: "UnFollow" })).toBeVisible();
  await post.getByRole("button", { name: "Like", exact: true }).click();
  await expect(post.getByRole("button", { name: "1 Like" })).toBeVisible();
});

test("adds images to a post", async ({ page }) => {
  // Over 1 MB, which Next.js would refuse without the setting in next.config.mjs.
  await page.getByLabel("Post images").setInputFiles({
    name: "cat.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(2 * 1024 * 1024, 1),
  });
  const post = await createPost(page, `Look at my cat ${Date.now()}`);
  await expect(post.getByAltText("post attachment")).toHaveCount(1);
  await expect(page.getByLabel("Post images")).toHaveValue("");
});

test("loads older posts while scrolling", async ({ page }) => {
  const posts = page.locator(".post_single");
  const oldest = posts.filter({ hasText: "Old post 1." });
  await expect(posts).toHaveCount(10);
  await expect(oldest).toHaveCount(0);

  await posts.first().hover();
  await expect(async () => {
    await page.mouse.wheel(0, 5000);
    await expect(oldest).toHaveCount(1, { timeout: 500 });
  }).toPass();
  await expect(page.getByText("No more data to load.")).toBeAttached();
  // Every post is shown once.
  const texts = await posts.locator(".post_body").allInnerTexts();
  expect(new Set(texts).size).toBe(texts.length);
});

test("dates comments and refuses a blank edit", async ({ page }) => {
  const post = await createPost(page, `Ask me anything ${Date.now()}`);
  await post.getByRole("button", { name: "Comments" }).click();
  const dialog = page.getByRole("alertdialog");
  await dialog.locator(".ql-editor").fill("What about fish?");
  await dialog.getByRole("button", { name: "Comment", exact: true }).click();
  await expect(dialog).toBeHidden();
  const comment = post.locator(".comment_single");
  await expect(comment).toContainText("What about fish?");
  // Not 2020, when the author signed up.
  await expect(comment).not.toContainText("Jan 2, 2020");

  await comment.getByRole("button", { name: "Edit" }).click();
  await expect(dialog.locator(".ql-editor")).toHaveText("What about fish?");
  await dialog.locator(".ql-editor").fill("");
  await dialog.getByRole("button", { name: "Update" }).click();
  await expect(page.getByText("The text can not be empty", { exact: true })).toBeVisible();
  await expect(dialog).toBeVisible();

  await dialog.locator(".ql-editor").fill("What about birds?");
  await dialog.getByRole("button", { name: "Update" }).click();
  await expect(comment).toContainText("What about birds?");
});

test("edits a post on the profile page", async ({ page }) => {
  const text = `Tpyo ${Date.now()}`;
  await createPost(page, text);
  await page.goto("/profile");
  await page
    .locator(".post_single", { hasText: text })
    .getByRole("button", { name: "Edit post" })
    .click();
  const dialog = page.getByRole("alertdialog");
  await dialog.locator(".ql-editor").fill(`Fixed ${text}`);
  await dialog.getByRole("button", { name: "Update" }).click();
  await expect(page.locator(".post_single", { hasText: `Fixed ${text}` })).toBeVisible();
});

test("asks before deleting a post", async ({ page }) => {
  const text = `Delete me ${Date.now()}`;
  await createPost(page, text);
  await page.goto("/profile");
  const post = page.locator(".post_single", { hasText: text });
  const dialog = page.getByRole("alertdialog");

  await post.getByRole("button", { name: "Delete post" }).click();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await expect(post).toBeVisible();

  await post.getByRole("button", { name: "Delete post" }).click();
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(post).toHaveCount(0);
});

test("shows the posts of a deleted user as anonymous", async ({ page }) => {
  const post = page.locator(".post_single", { hasText: "Goldfish remember faces" });
  await expect(post.getByRole("heading", { name: "Anonymous" })).toBeVisible();
  await expect(page.getByRole("button", { name: "UnFollow" }).first()).toBeVisible();
  await expect(post.getByRole("button", { name: /follow/i })).toHaveCount(0);
  await post.getByRole("heading", { name: "Anonymous" }).click();
  await expect(page).toHaveURL("/");
});
