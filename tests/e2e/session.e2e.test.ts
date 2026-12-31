import type { Page } from "@playwright/test";
import { expect, login, test } from "../helpers/e2e";
import { fakeJwt } from "../helpers/jwt.mjs";

const expired = () => fakeJwt({ expiresIn: -60 });

const setTokens = (page: Page, accessToken: string, refreshToken?: string) =>
  page.context().addCookies(
    Object.entries({ accessToken, refreshToken }).flatMap(([name, value]) =>
      value ? [{ name, value, domain: "localhost", path: "/" }] : [],
    ),
  );

// The follower count appears only in the profile summary, not on posts.
const expectOwnProfile = (page: Page) =>
  expect(page.locator(".user", { has: page.locator(".followers") })).toContainText("Test Owner");

test("sends visitors with a fully expired session to login", async ({ page }) => {
  await setTokens(page, expired(), expired());
  await page.goto("/profile");
  await expect(page).toHaveURL("/login");
});

test("sends visitors with no refresh token to login", async ({ page }) => {
  await setTokens(page, expired());
  await page.goto("/profile");
  await expect(page).toHaveURL("/login");
});

test("renews an expired access token", async ({ page }) => {
  await setTokens(page, expired(), fakeJwt());
  const response = await page.goto("/profile");
  expect(await response?.headerValue("set-cookie")).toContain("accessToken=");
  await expectOwnProfile(page);
});

test("recovers when the API rejects the access token", async ({ page }) => {
  await setTokens(page, fakeJwt({ rejected: true }), fakeJwt());
  await page.goto("/profile");
  await expectOwnProfile(page);
});

// Such as after the password was changed on another device.
for (const path of ["/", "/profile", "/followers", "/following", "/profile/friend"]) {
  test(`sends visitors whose session was ended from ${path} to login`, async ({ page }) => {
    await setTokens(page, fakeJwt({ rejected: true }), fakeJwt({ rejected: true }));
    await page.goto(path);
    await expect(page).toHaveURL("/login");
    // The page no longer shows an account, and logging in works.
    await expect(page.getByRole("button", { name: "Signup" })).toBeVisible();
    expect(await page.context().cookies()).toEqual([]);
    await login(page);
    await expect(page).toHaveURL("/");
  });
}
