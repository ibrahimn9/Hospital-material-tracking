import { expect, test } from "@playwright/test";
import { signIn } from "./helpers.js";

test.describe("who sees what", () => {
  test("a visitor is sent to sign in, then back to the page asked for", async ({ page }) => {
    await page.goto("/admin/user-management");
    await expect(page).toHaveURL(/\/$/);
    await page.getByLabel("Nom d'utilisateur").fill("admin");
    await page.getByLabel("Mot de passe").fill(process.env.E2E_ADMIN_PASSWORD || "Admin12345");
    await page.getByRole("button", { name: "Se connecter" }).click();
    await expect(page).toHaveURL(/\/admin\/user-management$/);
    await expect(page.getByRole("heading", { name: "Gestion des utilisateurs" })).toBeVisible();
  });

  test("a user who opens an administrator's page lands in their own area", async ({ page }) => {
    await signIn(page, "utilisateur");
    await page.goto("/admin/material-management");
    await expect(page).toHaveURL(/\/utilisateur$/);
  });

  test("a wrong password is refused with a message", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Nom d'utilisateur").fill("technicien");
    await page.getByLabel("Mot de passe").fill("not-the-password-1");
    await page.getByRole("button", { name: "Se connecter" }).click();
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });
});
