import { expect, test } from "@playwright/test";
import { openMenu, signIn } from "./helpers.js";

// One repair from start to end, each step by the role that takes it. The
// names carry a run id so that the journey can run again on the same data.
const run = Date.now().toString(36);
const ROOM = `Salle E2E ${run}`;
const ITEM = `PC E2E ${run}`;
const PROBLEM = `Écran noir au démarrage (${run})`;
const REPORT = "Câble d'alimentation de l'écran remplacé, test au démarrage concluant.";

test.describe.serial("a repair, from the room to the report", () => {
  test("the administrator adds a room, then equipment in it", async ({ page }) => {
    await signIn(page, "admin");

    await openMenu(page, "Gestion des Salles et Structures");
    await page.getByRole("tab", { name: "Salles" }).click();
    const roomForm = page.getByRole("form", { name: "Ajouter une salle" });
    await roomForm.getByLabel("Nom", { exact: true }).fill(ROOM);
    await roomForm.getByLabel("Bureau", { exact: true }).selectOption({ index: 1 });
    await roomForm.getByRole("button", { name: "Ajouter", exact: true }).click();
    await expect(page.getByRole("cell", { name: ROOM, exact: true })).toBeVisible();

    await openMenu(page, "Gestion des Matériaux");
    await page.getByRole("button", { name: "Ajouter un matériel" }).click();
    // The filter bar has fields of the same names: work inside the form.
    const form = page.getByRole("form", { name: "Ajouter un matériel" });
    await form.getByLabel("Nom", { exact: true }).fill(ITEM);
    await form.getByLabel("Modèle", { exact: true }).fill("Dell OptiPlex 7010");
    await form.getByLabel("Type", { exact: true }).selectOption("Ordinateur");
    await form.getByLabel("Salle", { exact: true }).selectOption({ label: ROOM });
    await form.getByLabel("Responsable", { exact: true }).selectOption({ label: "Samia Haddad" });
    await form.getByRole("button", { name: "Ajouter", exact: true }).click();
    await expect(page.getByText("Matériel ajouté.")).toBeVisible();

    await page.getByLabel("Rechercher", { exact: true }).fill(ITEM);
    const row = page.getByRole("row", { name: new RegExp(ITEM) });
    await expect(row).toContainText(ROOM);
    await expect(row).toContainText("Actif");
  });

  test("the user in charge of it files a request", async ({ page }) => {
    await signIn(page, "utilisateur");
    await openMenu(page, "Mes demandes");
    await page.getByRole("button", { name: "Nouvelle demande" }).click();
    await page.getByLabel("Matériel concerné").selectOption({ label: `${ITEM} · Dell OptiPlex 7010` });
    await expect(page.getByLabel("Type de matériel")).toHaveValue("Ordinateur");
    await page.getByLabel("Description du problème").fill(PROBLEM);
    await page.getByRole("button", { name: "Envoyer la demande" }).click();
    await expect(page.getByRole("row", { name: new RegExp(PROBLEM.replace(/[()]/g, "\\$&")) })).toContainText(
      "En attente",
    );
  });

  test("a technician takes it and closes it with a report", async ({ page }) => {
    await signIn(page, "technicien");
    await openMenu(page, "Demandes de réparation");
    const card = page.getByRole("article").filter({ hasText: PROBLEM });
    await card.getByRole("button", { name: "Prendre en charge" }).click();
    await expect(page.getByText("Demande prise en charge.")).toBeVisible();

    await page.getByRole("button", { name: /Mes interventions/ }).click();
    await card.getByRole("button", { name: "Clôturer" }).click();
    await card.getByLabel("Rapport d'intervention").fill(REPORT);
    await card.getByRole("button", { name: "Clôturer avec ce rapport" }).click();
    await expect(page.getByText("Demande clôturée avec son rapport.")).toBeVisible();
  });

  test("the user sees it done and downloads the report", async ({ page }) => {
    await signIn(page, "utilisateur");
    await openMenu(page, "Mes demandes");
    const row = page.getByRole("row").filter({ hasText: PROBLEM });
    await expect(row).toContainText("Terminée");
    await expect(row).toContainText("Karim Benali");
    const download = page.waitForEvent("download");
    await row.getByRole("button", { name: /Télécharger le rapport/ }).click();
    expect((await download).suggestedFilename()).toMatch(/^rapport-demande-\d+\.pdf$/);
  });

  test("the equipment keeps the repair in its history", async ({ page }) => {
    await signIn(page, "admin");
    await openMenu(page, "Gestion des Matériaux");
    await page.getByLabel("Rechercher", { exact: true }).fill(ITEM);
    await page.getByRole("link", { name: ITEM }).click();
    await expect(page.getByRole("heading", { name: ITEM })).toBeVisible();
    const history = page.getByRole("region", { name: "Historique des demandes" });
    await expect(history).toContainText(PROBLEM);
    await expect(history).toContainText("Terminée");
    await expect(history).toContainText(REPORT);
  });
});
