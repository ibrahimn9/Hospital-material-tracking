import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import resources from "../../../services";
import { renderApp, USERS } from "../../../test/render";
import { notify } from "../../../utils/notify";
import TechDemande from "../TechDemande";

vi.mock("../../../services", () => ({
  default: { demandes: { getAll: vi.fn(), take: vi.fn(), reject: vi.fn(), close: vi.fn() } },
}));
vi.mock("../../../utils/notify", () => ({ notify: { success: vi.fn(), error: vi.fn() } }));

const { demandes } = resources;
const author = { userId: 4, username: "utilisateur", Personne: { prenom: "Samia", nom: "Haddad" } };
const REQUESTS = [
  { id: 1, type: "Imprimante", desc: "Bourrage", status: "en_attente", date: "2025-05-02", Compte: author },
  {
    id: 2,
    type: "Ordinateur",
    desc: "Écran noir",
    status: "en_cours",
    assignedTo: 3,
    date: "2025-05-01",
    Compte: author,
  },
  {
    id: 3,
    type: "Autre",
    desc: "Onduleur",
    status: "en_cours",
    assignedTo: 99,
    date: "2025-04-30",
    Compte: author,
  },
];

const card = (id) => screen.getByRole("article", { name: new RegExp(`^N° ${id} `) });

beforeEach(() => {
  vi.clearAllMocks();
  demandes.getAll.mockResolvedValue({ data: REQUESTS });
});

const show = () => renderApp(<TechDemande />, { user: USERS.technicien, route: "/technicien/demandes" });

describe("the technicians' request page", () => {
  it("counts the requests of each tab", async () => {
    show();
    expect(await screen.findByRole("button", { name: "À traiter (1)" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Mes interventions (1)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "En cours (2)" })).toBeInTheDocument();
  });

  it("takes a waiting request", async () => {
    demandes.take.mockResolvedValue({ data: {} });
    show();
    await screen.findByText("Bourrage");
    await userEvent.click(within(card(1)).getByRole("button", { name: "Prendre en charge" }));
    await waitFor(() => expect(demandes.take).toHaveBeenCalledWith(1));
  });

  it("closes one's own request only with a report", async () => {
    demandes.close.mockResolvedValue({ data: {} });
    show();
    await userEvent.click(await screen.findByRole("button", { name: /Mes interventions/ }));
    await userEvent.click(within(card(2)).getByRole("button", { name: "Clôturer" }));
    const send = within(card(2)).getByRole("button", { name: "Clôturer avec ce rapport" });
    await userEvent.click(send);
    expect(await within(card(2)).findByText("Décrivez le travail effectué.")).toBeInTheDocument();
    await userEvent.type(within(card(2)).getByLabelText("Rapport d'intervention"), "Nappe remplacée.");
    await userEvent.click(send);
    await waitFor(() => expect(demandes.close).toHaveBeenCalledWith(2, "Nappe remplacée."));
  });

  it("leaves another technician's request alone", async () => {
    show();
    await userEvent.click(await screen.findByRole("button", { name: /En cours/ }));
    expect(within(card(3)).queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows who was first when another technician took the request a moment before", async () => {
    const conflict = {
      response: { status: 409, data: { message: "Action impossible sur une demande « En cours »." } },
    };
    demandes.take.mockRejectedValue(conflict);
    show();
    await screen.findByText("Bourrage");
    expect(demandes.getAll).toHaveBeenCalledTimes(1);
    // Meanwhile, a colleague took it.
    demandes.getAll.mockResolvedValue({
      data: REQUESTS.map((d) => (d.id === 1 ? { ...d, status: "en_cours", assignedTo: 99 } : d)),
    });

    await userEvent.click(within(card(1)).getByRole("button", { name: "Prendre en charge" }));
    await waitFor(() => expect(notify.error).toHaveBeenCalledWith(conflict));
    // The list is fetched again: the request leaves the tab of waiting ones.
    await waitFor(() => expect(demandes.getAll).toHaveBeenCalledTimes(2));
    expect(await screen.findByRole("button", { name: "À traiter (0)" })).toBeInTheDocument();
  });
});
