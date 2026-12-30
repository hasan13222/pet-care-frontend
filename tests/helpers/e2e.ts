import { test as base, expect, type Page } from "@playwright/test";

/** Blocks every outside request from the browser, such as Stripe and imgbb. */
export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.route(
      (url) => url.hostname !== "localhost",
      (route) => route.abort(),
    );
    await provide(page);
  },
});

export async function login(page: Page, password = "secret") {
  await page.goto("/login");
  const form = page.locator("form");
  await form.getByLabel("Email").fill("owner@example.com");
  await form.getByLabel("Password").fill(password);
  await form.getByRole("button", { name: "Login" }).click();
}

export { expect };
