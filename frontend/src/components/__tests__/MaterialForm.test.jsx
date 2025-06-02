import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import resources from "../../services";
import { notify } from "../../utils/notify";
import { renderApp } from "../../test/render";
import MaterialForm from "../MaterialForm";

vi.mock("../../services", () => ({
  default: {
    salles: { getAll: vi.fn() },
    comptes: { getAll: vi.fn() },
    materials: { getAll: vi.fn(), createOne: vi.fn(), updateOne: vi.fn() },
  },
}));
vi.mock("../../utils/notify", () => ({ notify: { success: vi.fn(), error: vi.fn() } }));

const { salles, comptes, materials } = resources;

const printer = {
  materialID: 12,
  materialName: "Imprimante accueil",
  model: "HP LaserJet M404",
  type: "Imprimante",
  stateID: 2,
  salleID: 5,
  respID: 4,
  desc: "Bourrage fréquent",
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(salles.getAll).mockResolvedValue({
    data: [
      { salleID: 5, salleName: "Accueil" },
      { salleID: 6, salleName: "Salle de radio" },
    ],
  });
  vi.mocked(comptes.getAll).mockResolvedValue({
    data: [{ userId: 4, Personne: { prenom: "Samia", nom: "Haddad" } }],
  });
  vi.mocked(materials.createOne).mockResolvedValue({ data: {} });
  vi.mocked(materials.updateOne).mockResolvedValue({ data: {} });
});

describe("MaterialForm", () => {
  it("adds equipment with the numbers and empty description the API expects", async () => {
    const onDone = vi.fn();
    renderApp(<MaterialForm editing={null} onDone={onDone} />);
    const form = screen.getByRole("form", { name: "Ajouter un matériel" });
    await within(form).findByRole("option", { name: "Samia Haddad" });

    await userEvent.type(within(form).getByLabelText("Nom"), "PC radiologie");
    await userEvent.type(within(form).getByLabelText("Modèle"), "HP Z2 G5");
    await userEvent.selectOptions(within(form).getByLabelText("Type"), "Ordinateur");
    await userEvent.selectOptions(within(form).getByLabelText("Salle"), "Salle de radio");
    await userEvent.selectOptions(within(form).getByLabelText("Responsable"), "Samia Haddad");
    await userEvent.click(within(form).getByRole("button", { name: "Ajouter" }));

    await waitFor(() =>
      expect(materials.createOne).toHaveBeenCalledWith({
        materialName: "PC radiologie",
        model: "HP Z2 G5",
        type: "Ordinateur",
        stateID: 1,
        salleID: 6,
        respID: 4,
        desc: null,
      }),
    );
    expect(notify.success).toHaveBeenCalledWith("Matériel ajouté.");
    expect(onDone).toHaveBeenCalled();
  });

  it("says what is missing before sending", async () => {
    renderApp(<MaterialForm editing={null} onDone={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(await screen.findByText("Le nom est requis.")).toBeInTheDocument();
    expect(screen.getByText("Le modèle est requis.")).toBeInTheDocument();
    expect(screen.getByText("Choisissez le type.")).toBeInTheDocument();
    expect(screen.getByText("Choisissez la salle.")).toBeInTheDocument();
    expect(screen.getByText("Choisissez le responsable.")).toBeInTheDocument();
    expect(materials.createOne).not.toHaveBeenCalled();
  });

  it("edits an item, and clearing its description sends null", async () => {
    renderApp(<MaterialForm editing={printer} onDone={() => {}} />);
    const form = screen.getByRole("form", { name: "Modifier « Imprimante accueil »" });
    await within(form).findByRole("option", { name: "Samia Haddad" });
    expect(within(form).getByLabelText("Modèle")).toHaveValue("HP LaserJet M404");

    await userEvent.clear(within(form).getByLabelText("Description (facultative)"));
    await userEvent.click(within(form).getByRole("button", { name: "Enregistrer" }));

    await waitFor(() =>
      expect(materials.updateOne).toHaveBeenCalledWith(12, {
        materialName: "Imprimante accueil",
        model: "HP LaserJet M404",
        type: "Imprimante",
        stateID: 2,
        salleID: 5,
        respID: 4,
        desc: null,
      }),
    );
    expect(notify.success).toHaveBeenCalledWith("Matériel mis à jour.");
  });

  it("stays open with the API's words when saving fails", async () => {
    const refusal = { response: { data: { message: "Cette salle n'existe plus." } } };
    vi.mocked(materials.updateOne).mockRejectedValue(refusal);
    const onDone = vi.fn();
    renderApp(<MaterialForm editing={printer} onDone={onDone} />);
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(notify.error).toHaveBeenCalledWith(refusal));
    expect(onDone).not.toHaveBeenCalled();
  });
});
