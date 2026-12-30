import { expect, login, test } from "../helpers/e2e";

for (const path of ["/", "/profile"]) {
  test(`sends logged-out visitors from ${path} to login`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL("/login");
  });
}

test("logs in and out", async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL("/");
  await expect(page.getByText("Brush your dog weekly")).toBeVisible();

  await page.getByRole("button", { name: "profile picture" }).click();
  await page.getByRole("menuitem", { name: "Logout" }).click();
  // Check the form, not the URL: the app sometimes shows the login page while
  // the address stays at "/".
  await expect(page.getByRole("button", { name: "Create Account" })).toBeVisible();

  await page.goto("/profile");
  await expect(page).toHaveURL("/login");
});

test("shows an error for a wrong password", async ({ page }) => {
  await login(page, "wrong");
  await expect(page.getByText("Login error", { exact: true })).toBeVisible();
  await expect(page).toHaveURL("/login");
});

test("signs up and continues to login", async ({ page }) => {
  await page.goto("/signup");
  const form = page.locator("form");
  await form.getByLabel("Name").fill("New Owner");
  await form.getByLabel("Email").fill("new@example.com");
  await form.getByLabel("Password").fill("secret");
  await form.getByRole("button", { name: "Signup" }).click();
  await expect(page).toHaveURL("/login");
});
