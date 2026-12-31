import type { Page } from "@playwright/test";
import { expect, login, test } from "../helpers/e2e";

/** Replaces Stripe's script with one that accepts every card. */
const stubStripe = (page: Page) =>
  page.route("https://js.stripe.com/**", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `
        window.Stripe = () => {
          const element = { mount() {}, destroy() {}, update() {}, on() {}, off() {} };
          return {
            elements: () => ({ create: () => element, getElement: () => element, update() {} }),
            createToken() {},
            createPaymentMethod: async () => ({ paymentMethod: { id: "pm_test" } }),
            confirmCardPayment: async () => ({ paymentIntent: { status: "succeeded" } }),
          };
        };`,
    }),
  );

test("unlocks a premium post and its images after paying", async ({ page }) => {
  await stubStripe(page);
  await login(page);
  const post = page.locator(".post_single", { hasText: "Premium Writer" });
  const image = post.getByAltText("post attachment");

  await expect(post).toContainText("Train your parrot");
  await expect(post).not.toContainText("THE SECRET WORD");
  await expect(image).toHaveCount(0);

  await post.getByRole("button", { name: "See Full Content for $20" }).click();
  await page.getByRole("button", { name: "Pay $20" }).click();

  await expect(post).toContainText("THE SECRET WORD");
  await expect(image).toHaveCount(1);
  await expect(post.getByRole("button", { name: "See Full Content for $20" })).toHaveCount(0);

  await page.reload();
  await expect(post).toContainText("THE SECRET WORD");
});
