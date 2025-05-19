import { beforeEach, describe, expect, it, vi } from "vitest";
import { downloadReportPdf } from "../reportPdf";

// A stand-in for jsPDF that records what is written.
const doc = vi.hoisted(() => ({
  internal: { pageSize: { getWidth: () => 210, getHeight: () => 297 } },
  setFontSize: vi.fn(),
  text: vi.fn(),
  addImage: vi.fn(),
  save: vi.fn(),
}));
vi.mock("jspdf", () => ({ jsPDF: vi.fn(() => doc) }));

const written = () => doc.text.mock.calls.map(([text]) => text).join("\n");

const demande = {
  id: 42,
  type: "Imprimante",
  Material: { materialName: "Imprimante accueil", model: "HP M404" },
  technicien: { username: "kb", Personne: { prenom: "Karim", nom: "Benali" } },
  Rapport: { context: "Tambour changé.", date: "2025-05-02T09:00:00", Compte: null },
};

beforeEach(() => vi.clearAllMocks());

describe("downloadReportPdf", () => {
  it("writes the request, the equipment, the technician and the work done", async () => {
    await downloadReportPdf(demande);
    const text = written();
    expect(text).toContain("Demande n° 42 · Imprimante");
    expect(text).toContain("Matériel : Imprimante accueil (HP M404)");
    expect(text).toContain("Technicien ayant traité : Karim Benali");
    expect(text).toContain("Tambour changé.");
    expect(text).toContain("Date : 02/05/2025");
  });

  it("names the file after the request", async () => {
    await downloadReportPdf(demande);
    expect(doc.save).toHaveBeenCalledWith("rapport-demande-42.pdf");
  });

  it("credits the report's author and leaves out the equipment line when there is none", async () => {
    await downloadReportPdf({
      ...demande,
      Material: null,
      Rapport: { ...demande.Rapport, Compte: { username: "admin", Personne: null } },
    });
    const text = written();
    expect(text).toContain("Technicien ayant traité : admin");
    expect(text).not.toContain("Matériel :");
  });
});
