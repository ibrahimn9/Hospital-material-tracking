import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import resources from "../../services";
import { notify } from "../../utils/notify";
import { renderApp, USERS } from "../../test/render";
import RequestForm from "../RequestForm";

vi.mock("../../services", () => ({
  default: {
    materials: { getAll: vi.fn() },
    demandes: { getAll: vi.fn(), createOne: vi.fn() },
  },
}));
vi.mock("../../utils/notify", () => ({ notify: { success: vi.fn(), error: vi.fn() } }));

const { materials, demandes } = resources;

const items = [
  { materialID: 7, materialName: "PC accueil", model: "Dell OptiPlex 7010", type: "Ordinateur" },
  { materialID: 9, materialName: "Imprimante bureau 2", model: "HP LaserJet M404", type: "Imprimante" },
];

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(materials.getAll).mockResolvedValue({ data: items });
  vi.mocked(demandes.createOne).mockResolvedValue({ data: {} });
});

describe("RequestForm", () => {
  it("offers the reader's own equipment only", async () => {
    renderApp(<RequestForm onDone={() => {}} />, { user: USERS.utilisateur });
    expect(
      await screen.findByRole("option", { name: "PC accueil · Dell OptiPlex 7010" }),
    ).toBeInTheDocument();
    expect(materials.getAll).toHaveBeenCalledWith({ respID: USERS.utilisateur.id });
  });

  it("fills in the type of the chosen item and files the request about it", async () => {
    const onDone = vi.fn();
    renderApp(<RequestForm onDone={onDone} />, { user: USERS.utilisateur });
    await screen.findByRole("option", { name: "Imprimante bureau 2 · HP LaserJet M404" });

    await userEvent.selectOptions(screen.getByLabelText("Matériel concerné"), "9");
    expect(screen.getByLabelText("Type de matériel")).toHaveValue("Imprimante");
    await userEvent.type(screen.getByLabelText("Description du problème"), "  Bourrage papier constant  ");
    await userEvent.click(screen.getByRole("button", { name: "Envoyer la demande" }));

    await waitFor(() =>
      expect(demandes.createOne).toHaveBeenCalledWith({
        type: "Imprimante",
        desc: "Bourrage papier constant",
        materialID: 9,
      }),
    );
    expect(notify.success).toHaveBeenCalledWith("Demande envoyée.");
    expect(onDone).toHaveBeenCalled();
  });

  it("files a request about equipment that is not listed, by its type", async () => {
    renderApp(<RequestForm onDone={() => {}} />, { user: USERS.utilisateur });
    await userEvent.selectOptions(screen.getByLabelText("Type de matériel"), "Ordinateur");
    await userEvent.type(
      screen.getByLabelText("Description du problème"),
      "Le poste du couloir ne démarre plus",
    );
    await userEvent.click(screen.getByRole("button", { name: "Envoyer la demande" }));
    await waitFor(() =>
      expect(demandes.createOne).toHaveBeenCalledWith({
        type: "Ordinateur",
        desc: "Le poste du couloir ne démarre plus",
        materialID: null,
      }),
    );
  });

  it("asks for the type and a description before sending", async () => {
    renderApp(<RequestForm onDone={() => {}} />, { user: USERS.utilisateur });
    await userEvent.type(screen.getByLabelText("Description du problème"), "   ");
    await userEvent.click(screen.getByRole("button", { name: "Envoyer la demande" }));
    expect(await screen.findByText("Choisissez le type de matériel.")).toBeInTheDocument();
    expect(screen.getByText("Décrivez le problème.")).toBeInTheDocument();
    expect(screen.getByLabelText("Description du problème")).toHaveAttribute("aria-invalid", "true");
    expect(demandes.createOne).not.toHaveBeenCalled();
  });

  it("keeps the form open with the API's words when sending fails", async () => {
    const refusal = { response: { data: { message: "Ce matériel a déjà une demande en cours." } } };
    vi.mocked(demandes.createOne).mockRejectedValue(refusal);
    const onDone = vi.fn();
    renderApp(<RequestForm onDone={onDone} />, { user: USERS.utilisateur });
    await screen.findByRole("option", { name: "PC accueil · Dell OptiPlex 7010" });
    await userEvent.selectOptions(screen.getByLabelText("Matériel concerné"), "7");
    await userEvent.type(screen.getByLabelText("Description du problème"), "Écran noir");
    await userEvent.click(screen.getByRole("button", { name: "Envoyer la demande" }));
    await waitFor(() => expect(notify.error).toHaveBeenCalledWith(refusal));
    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Description du problème")).toHaveValue("Écran noir");
  });
});
