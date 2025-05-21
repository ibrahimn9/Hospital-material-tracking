import { beforeEach, describe, expect, it, vi } from "vitest";
import { autoTable } from "jspdf-autotable";
import { describeFilters, downloadInventoryPdf } from "../inventoryPdf";

const doc = vi.hoisted(() => ({
  internal: { pageSize: { getWidth: () => 297, getHeight: () => 210 } },
  setFontSize: vi.fn(),
  text: vi.fn(),
  save: vi.fn(),
  getNumberOfPages: () => 1,
}));
vi.mock("jspdf", () => ({ jsPDF: vi.fn(() => doc) }));
vi.mock("jspdf-autotable", () => ({ autoTable: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

describe("describeFilters", () => {
  it("puts the filters in words", () => {
    const places = { structures: { 2: "Polyclinique" } };
    expect(describeFilters({ q: "hp", type: "Imprimante", stateID: "2", structureID: "2" }, places)).toBe(
      "Recherche : « hp » · Type : Imprimante · État : Endommagé · Structure : Polyclinique",
    );
  });

  it("says when the whole inventory is exported", () => {
    expect(describeFilters({})).toBe("Tout le parc");
  });
});

describe("downloadInventoryPdf", () => {
  const material = {
    materialName: "PC accueil",
    type: "Ordinateur",
    model: "Dell 3080",
    State: { stateName: "actif" },
    Salle: {
      salleName: "Salle 1",
      Bureau: {
        bureauName: "Accueil",
        Service: { serviceName: "Urgences", Structure: { structureName: "Siège" } },
      },
    },
    Compte: { username: "kb", Personne: { prenom: "Karim", nom: "Benali" } },
  };

  it("writes one row per item, from the name to the person in charge", async () => {
    await downloadInventoryPdf([material], "Tout le parc", new Date("2025-05-19T12:00:00"));
    const [, options] = vi.mocked(autoTable).mock.calls[0];
    expect(options.head[0]).toHaveLength(9);
    expect(options.body).toEqual([
      [
        "PC accueil",
        "Ordinateur",
        "Dell 3080",
        "Actif",
        "Siège",
        "Urgences",
        "Accueil",
        "Salle 1",
        "Karim Benali",
      ],
    ]);
  });

  it("states the filters, the count and the date, and names the file by day", async () => {
    await downloadInventoryPdf([material, material], "Type : Ordinateur", new Date("2025-05-19T12:00:00"));
    const lines = doc.text.mock.calls.map(([text]) => text);
    expect(lines).toContain("Type : Ordinateur · 2 matériel(s) · 19/05/2025");
    expect(doc.save).toHaveBeenCalledWith("inventaire-2025-05-19.pdf");
  });
});
