import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import resources from "../../services";
import { notify } from "../../utils/notify";
import { downloadReportPdf } from "../../utils/reportPdf";
import { renderApp, USERS } from "../../test/render";
import UserDemandeTable from "../UserDemandeTable";

vi.mock("../../services", () => ({
  default: {
    materials: { getAll: vi.fn() },
    demandes: { getAll: vi.fn(), createOne: vi.fn(), deleteOne: vi.fn() },
  },
}));
vi.mock("../../utils/notify", () => ({ notify: { success: vi.fn(), error: vi.fn() } }));
vi.mock("../../utils/reportPdf", () => ({ downloadReportPdf: vi.fn() }));

const { materials, demandes } = resources;

const technicien = { Personne: { prenom: "Karim", nom: "Benali" } };
const list = [
  {
    id: 4,
    status: "terminee",
    type: "Ordinateur",
    desc: "Écran noir",
    date: "2025-05-02",
    Material: { materialName: "PC accueil" },
    technicien,
    Rapport: { context: "Câble remplacé." },
  },
  { id: 5, status: "rejetee", type: "Imprimante", date: "2025-05-03", remarque: "Doublon de la n° 4." },
  { id: 6, status: "en_attente", type: "Scanner", desc: "Ne s'allume plus", date: "2025-05-04" },
  { id: 7, status: "en_cours", type: "Ordinateur", date: "2025-05-05", technicien },
];

const query = { data: list, isSuccess: true, isPending: false, isError: false };
const rowOf = (id) =>
  screen.getAllByRole("row").find((row) => within(row).queryByRole("cell", { name: String(id) }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(materials.getAll).mockResolvedValue({ data: [] });
});

describe("UserDemandeTable", () => {
  it("lists the requests that need work first", () => {
    renderApp(<UserDemandeTable query={query} />, { user: USERS.utilisateur });
    const ids = screen
      .getAllByRole("row")
      .slice(1)
      .map((row) => within(row).getAllByRole("cell")[0].textContent);
    expect(ids).toEqual(["6", "7", "4", "5"]);
  });

  it("names the item, or else its type, and who took the request", () => {
    renderApp(<UserDemandeTable query={query} />, { user: USERS.utilisateur });
    expect(rowOf(4)).toHaveTextContent("PC accueil");
    expect(rowOf(4)).toHaveTextContent("Karim Benali");
    expect(rowOf(6)).toHaveTextContent("Scanner");
    expect(rowOf(6)).toHaveTextContent("En attente");
  });

  it("gives the reason of a refusal", () => {
    renderApp(<UserDemandeTable query={query} />, { user: USERS.utilisateur });
    expect(rowOf(5)).toHaveTextContent("Doublon de la n° 4.");
  });

  it("downloads the report of a finished repair", async () => {
    vi.mocked(downloadReportPdf).mockResolvedValue(undefined);
    renderApp(<UserDemandeTable query={query} />, { user: USERS.utilisateur });
    await userEvent.click(screen.getByRole("button", { name: "Télécharger le rapport de la demande 4" }));
    expect(downloadReportPdf).toHaveBeenCalledWith(list[0]);
  });

  it("says so when the report cannot be made", async () => {
    const failure = new Error("no font");
    vi.mocked(downloadReportPdf).mockRejectedValue(failure);
    renderApp(<UserDemandeTable query={query} />, { user: USERS.utilisateur });
    await userEvent.click(screen.getByRole("button", { name: "Télécharger le rapport de la demande 4" }));
    await waitFor(() => expect(notify.error).toHaveBeenCalledWith(failure, "Le PDF n'a pas pu être créé."));
  });

  it("lets a waiting request be withdrawn, once confirmed", async () => {
    vi.mocked(demandes.deleteOne).mockResolvedValue({});
    renderApp(<UserDemandeTable query={query} />, { user: USERS.utilisateur });
    expect(screen.getAllByRole("button", { name: /^Retirer la demande/ })).toHaveLength(1);

    await userEvent.click(screen.getByRole("button", { name: "Retirer la demande 6" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Retirer la demande n° 6 ?");
    await userEvent.click(within(dialog).getByRole("button", { name: "Retirer" }));
    await waitFor(() => expect(demandes.deleteOne).toHaveBeenCalledWith(6));
    expect(notify.success).toHaveBeenCalledWith("Demande retirée.");
  });

  it("opens the form to file a new request", async () => {
    renderApp(<UserDemandeTable query={query} />, { user: USERS.utilisateur });
    await userEvent.click(screen.getByRole("button", { name: "Nouvelle demande" }));
    expect(screen.getByRole("form", { name: "Nouvelle demande de réparation" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Annuler" }));
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
  });
});
