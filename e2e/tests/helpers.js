import { expect } from "@playwright/test";

/** The accounts of npm run db:seed -- --demo; passwords from the environment. */
export const ACCOUNTS = {
  admin: { username: "admin", password: process.env.E2E_ADMIN_PASSWORD || "Admin12345" },
  technicien: { username: "technicien", password: process.env.E2E_DEMO_PASSWORD || "Demo12345" },
  utilisateur: { username: "utilisateur", password: process.env.E2E_DEMO_PASSWORD || "Demo12345" },
};

/** Signs in as one of the demo accounts and waits for its area. */
export const signIn = async (page, role) => {
  const { username, password } = ACCOUNTS[role];
  await page.goto("/");
  await page.getByLabel("Nom d'utilisateur").fill(username);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL(new RegExp(`/${role}$`));
};

/** Follows an entry of the side navigation. */
export const openMenu = (page, label) =>
  page.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", { name: label }).click();
