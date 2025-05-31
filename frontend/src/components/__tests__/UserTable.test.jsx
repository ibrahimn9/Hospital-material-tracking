import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import resources from "../../services";
import { notify } from "../../utils/notify";
import { renderApp, USERS } from "../../test/render";
import UserTable from "../UserTable";

vi.mock("../../services", () => ({
  default: { comptes: { getAll: vi.fn(), createOne: vi.fn(), updateOne: vi.fn(), deleteOne: vi.fn() } },
}));
vi.mock("../../utils/notify", () => ({ notify: { success: vi.fn(), error: vi.fn() } }));

const { comptes } = resources;

const account = (userId, username, role, prenom, nom) => ({
  userId,
  username,
  Type: { TypeName: role },
  Personne: { prenom, nom, date_naissance: "1990-06-01" },
});

const accounts = [
  account(1, "admin", "admin", "Principal", "Administrateur"),
  account(3, "technicien", "technicien", "Karim", "Benali"),
];

const query = { data: accounts, isSuccess: true, isPending: false, isError: false };

beforeEach(() => vi.clearAllMocks());

describe("UserTable", () => {
  it("lists each account with its role, and marks the reader's own", () => {
    renderApp(<UserTable query={query} />, { user: USERS.admin });
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("Principal Administrateur(vous)");
    expect(within(rows[1]).getByText("Karim Benali")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Technicien")).toBeInTheDocument();
  });

  it("offers no way to delete one's own account", () => {
    renderApp(<UserTable query={query} />, { user: USERS.admin });
    expect(screen.queryByRole("button", { name: "Supprimer admin" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Supprimer technicien" })).toBeInTheDocument();
  });

  it("deletes an account only once the deletion is confirmed", async () => {
    vi.mocked(comptes.deleteOne).mockResolvedValue({});
    renderApp(<UserTable query={query} />, { user: USERS.admin });

    await userEvent.click(screen.getByRole("button", { name: "Supprimer technicien" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Annuler" }));
    expect(comptes.deleteOne).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Supprimer technicien" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Supprimer" }));
    await waitFor(() => expect(comptes.deleteOne).toHaveBeenCalledWith(3));
    expect(notify.success).toHaveBeenCalledWith("Compte supprimé.");
  });

  it("says why a deletion was refused", async () => {
    const refusal = { response: { data: { message: "Ce compte a du matériel à sa charge." } } };
    vi.mocked(comptes.deleteOne).mockRejectedValue(refusal);
    renderApp(<UserTable query={query} />, { user: USERS.admin });

    await userEvent.click(screen.getByRole("button", { name: "Supprimer technicien" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Supprimer" }));
    await waitFor(() => expect(notify.error).toHaveBeenCalledWith(refusal));
  });

  it("opens the form to create an account, or to edit one", async () => {
    renderApp(<UserTable query={query} />, { user: USERS.admin });
    await userEvent.click(screen.getByRole("button", { name: "Créer un compte" }));
    expect(screen.getByRole("form", { name: "Créer un compte" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Modifier technicien" }));
    const form = screen.getByRole("form", { name: "Modifier le compte « technicien »" });
    expect(within(form).getByLabelText("Prénom")).toHaveValue("Karim");
  });
});
