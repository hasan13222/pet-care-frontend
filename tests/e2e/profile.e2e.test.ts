import { expect, login, test } from "../helpers/e2e";

test("edits a profile that has no phone, address or picture", async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL("/");
  await page.goto("/profile");
  await page.getByRole("button", { name: "Edit profile" }).click();

  const dialog = page.getByRole("alertdialog");
  await expect(dialog.getByLabel("Name")).toHaveValue("Test Owner");
  await expect(dialog.getByLabel("Address")).toHaveValue("");
  await dialog.getByLabel("Address").fill("12 Kennel Road");
  await dialog.getByLabel("Profile Picture").setInputFiles({
    name: "me.png",
    mimeType: "image/png",
    buffer: Buffer.from("picture"),
  });
  await dialog.getByRole("button", { name: "Update" }).click();

  await expect(dialog).toBeHidden();
  // The page updates without a reload.
  await expect(page.getByText("12 Kennel Road")).toBeVisible();
  await expect(page.locator('img[src*="uploaded.png"]').first()).toBeAttached();
});
