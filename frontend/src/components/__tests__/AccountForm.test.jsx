import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import resources from "../../services";
import { renderApp } from "../../test/render";
import AccountForm from "../AccountForm";

vi.mock("../../services", () => ({
  default: { comptes: { getAll: vi.fn(), createOne: vi.fn(), updateOne: vi.fn(), deleteOne: vi.fn() } },
}));

const { comptes } = resources;

const fill = async (fields) => {
  for (const [label, value] of Object.entries(fields)) {
    const input = screen.getByLabelText(label);
    await userEvent.clear(input);
    if (value) await userEvent.type(input, value);
  }
};

const person = {
  Prénom: "Nadia",
  Nom: "Kaci",
  "Date de naissance": "1991-03-14",
  "Nom d'utilisateur": "nkaci",
};

beforeEach(() => vi.clearAllMocks());

describe("AccountForm", () => {
  it("applies the password rules of the API", async () => {
    renderApp(<AccountForm editing={null} onDone={() => {}} />);
    await fill({ ...person, "Mot de passe": "abcdefgh" });
    await userEvent.click(screen.getByRole("button", { name: "Créer le compte" }));
    expect(await screen.findByText("Des lettres et des chiffres.")).toBeInTheDocument();
    await fill({ "Mot de passe": "abc1" });
    await userEvent.click(screen.getByRole("button", { name: "Créer le compte" }));
    expect(await screen.findByText("Au moins 8 caractères.")).toBeInTheDocument();
    expect(comptes.createOne).not.toHaveBeenCalled();
  });

  it("creates the account with its role", async () => {
    comptes.createOne.mockResolvedValue({ data: {} });
    const onDone = vi.fn();
    renderApp(<AccountForm editing={null} onDone={onDone} />);
    await fill({ ...person, "Mot de passe": "Kaci2025!" });
    await userEvent.selectOptions(screen.getByLabelText("Rôle"), "Technicien");
    await userEvent.click(screen.getByRole("button", { name: "Créer le compte" }));
    await waitFor(() =>
      expect(comptes.createOne).toHaveBeenCalledWith({
        prenom: "Nadia",
        nom: "Kaci",
        date_naissance: "1991-03-14",
        username: "nkaci",
        typeName: "technicien",
        password: "Kaci2025!",
      }),
    );
    expect(onDone).toHaveBeenCalled();
  });

  it("keeps the password when an edit leaves it empty", async () => {
    comptes.updateOne.mockResolvedValue({ data: {} });
    const compte = {
      userId: 9,
      username: "nkaci",
      Type: { TypeName: "technicien" },
      Personne: { prenom: "Nadia", nom: "Kaci", date_naissance: "1991-03-14" },
    };
    renderApp(<AccountForm editing={compte} onDone={() => {}} />);
    await userEvent.selectOptions(screen.getByLabelText("Rôle"), "Utilisateur");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(comptes.updateOne).toHaveBeenCalled());
    const [id, body] = comptes.updateOne.mock.calls[0];
    expect(id).toBe(9);
    expect(body).toMatchObject({ typeName: "utilisateur", username: "nkaci" });
    expect(body).not.toHaveProperty("password");
  });

  it("shows a username already taken on its field", async () => {
    comptes.createOne.mockRejectedValue({ response: { status: 409, data: {} } });
    renderApp(<AccountForm editing={null} onDone={() => {}} />);
    await fill({ ...person, "Mot de passe": "Kaci2025!" });
    await userEvent.click(screen.getByRole("button", { name: "Créer le compte" }));
    expect(await screen.findByText("Ce nom d'utilisateur est déjà pris.")).toBeInTheDocument();
  });
});
