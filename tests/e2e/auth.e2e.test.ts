import { expect, login, test } from "../helpers/e2e";

const privatePaths = [
  "/",
  "/profile",
  "/explore",
  "/followers",
  "/followers/friend",
  "/following",
  "/following/friend",
  "/change-password",
];
for (const path of privatePaths) {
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
  await expect(page).toHaveURL("/login");
  // The navigation bar no longer shows an account.
  await expect(page.getByRole("button", { name: "Signup" })).toBeVisible();
  await expect(page.getByRole("button", { name: "profile picture" })).toBeHidden();

  await page.goto("/profile");
  await expect(page).toHaveURL("/login");
});

test("shows an error for a wrong password", async ({ page }) => {
  await login(page, "wrong");
  await expect(page.getByText("Login error", { exact: true })).toBeVisible();
  await expect(page.getByText("Password not matched", { exact: true })).toBeVisible();
  await expect(page).toHaveURL("/login");
});

test("signs up and continues to login", async ({ page }) => {
  await page.goto("/signup");
  const form = page.locator("form");
  await form.getByLabel("Name").fill("New Owner");
  await form.getByLabel("Email").fill("new@example.com");
  await form.getByLabel("Password").fill("7-chars");
  await form.getByRole("button", { name: "Signup" }).click();
  await expect(form.getByText("Must be at least 8 characters")).toBeVisible();
  await form.getByLabel("Password").fill("long-secret");
  await form.getByRole("button", { name: "Signup" }).click();
  await expect(page).toHaveURL("/login");
});

test("explains why a signup is refused", async ({ page }) => {
  await page.goto("/signup");
  const form = page.locator("form");
  await form.getByLabel("Name").fill("Copycat");
  await form.getByLabel("Email").fill("owner@example.com");
  await form.getByLabel("Password").fill("long-secret");
  await form.getByRole("button", { name: "Signup" }).click();
  await expect(page.getByText("This email is already in use", { exact: true })).toBeVisible();
  await expect(page).toHaveURL("/signup");
});

test("keeps the tokens out of reach of scripts", async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL("/");

  const tokens = (await page.context().cookies()).filter(({ name }) => name.endsWith("Token"));
  expect(tokens.map(({ name }) => name).sort()).toEqual(["accessToken", "refreshToken"]);
  for (const token of tokens) {
    expect(token).toMatchObject({ httpOnly: true, secure: true, sameSite: "Lax" });
  }
});

test("lists users to follow", async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL("/");
  await page.goto("/explore");
  await expect(page.getByText("Premium Writer")).toBeVisible();
});

test("changes the password of the logged-in account", async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL("/");
  await page.goto("/change-password");
  await expect(page.getByLabel("Email")).toBeHidden();
  await page.getByLabel("Old Password").fill("secret");
  await page.getByLabel("New Password").fill("new-secret");
  await page.locator("form").getByRole("button", { name: "Change Password" }).click();
  await expect(page.getByText("change password success", { exact: true })).toBeVisible();
});

test("resets a forgotten password from the emailed link", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Forget Password?" }).click();
  await page.getByRole("alertdialog").getByPlaceholder("Email").fill("owner@example.com");
  await page.getByRole("button", { name: "Forget Password", exact: true }).click();
  await expect(page.getByText(/Link sent to your email/).first()).toBeVisible();

  await page.goto("/reset-password?token=valid-reset-token");
  await page.getByLabel("New Password").fill("new-secret");
  await page.getByRole("button", { name: "Reset Password" }).click();
  await expect(page).toHaveURL("/login");
});

test("explains a reset link without a token", async ({ page }) => {
  await page.goto("/reset-password");
  await expect(page.getByText(/reset link is incomplete/)).toBeVisible();
});
