import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import resources from "../../services";
import { renderApp } from "../../test/render";
import PlaceTable from "../PlaceTable";

vi.mock("../../services", () => {
  const api = () => ({ getAll: vi.fn(), createOne: vi.fn(), updateOne: vi.fn(), deleteOne: vi.fn() });
  return { default: { structures: api(), services: api() } };
});

const { structures, services } = resources;

beforeEach(() => {
  vi.clearAllMocks();
  structures.getAll.mockResolvedValue({ data: [{ structureID: 1, structureName: "Siège" }] });
  services.getAll.mockResolvedValue({ data: [{ servID: 7, serviceName: "Radiologie", structureID: 1 }] });
});

describe("PlaceTable", () => {
  it("lists the places of its level", async () => {
    renderApp(<PlaceTable kind="services" />);
    const row = await screen.findByRole("row", { name: /Radiologie/ });
    expect(within(row).getByText("Siège")).toBeInTheDocument();
  });

  it("checks the form before sending it", async () => {
    renderApp(<PlaceTable kind="services" />);
    await screen.findByText("Radiologie");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(await screen.findByText("Le nom est requis.")).toBeInTheDocument();
    expect(screen.getByText("Choisissez : structure.")).toBeInTheDocument();
    expect(screen.getByLabelText("Nom")).toHaveAttribute("aria-invalid", "true");
    expect(services.createOne).not.toHaveBeenCalled();
  });

  it("adds a place under the chosen parent", async () => {
    services.createOne.mockResolvedValue({ data: {} });
    renderApp(<PlaceTable kind="services" />);
    await screen.findByText("Radiologie");
    await userEvent.type(screen.getByLabelText("Nom"), "  Urgences ");
    await userEvent.selectOptions(screen.getByLabelText("Structure"), "Siège");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    await waitFor(() =>
      expect(services.createOne).toHaveBeenCalledWith({ serviceName: "Urgences", structureID: 1 }),
    );
    // The list is fetched again once the API has answered.
    await waitFor(() => expect(services.getAll).toHaveBeenCalledTimes(2));
  });

  it("shows a name already taken on the name field", async () => {
    structures.createOne.mockRejectedValue({
      response: { status: 409, data: { message: "Cet élément existe déjà." } },
    });
    renderApp(<PlaceTable kind="structures" />);
    await screen.findByText("Siège");
    await userEvent.type(screen.getByLabelText("Nom"), "Siège");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(await screen.findByText("Ce nom existe déjà à cet endroit.")).toBeInTheDocument();
  });

  it("deletes a place only once confirmed", async () => {
    structures.deleteOne.mockResolvedValue({ data: {} });
    renderApp(<PlaceTable kind="structures" />);
    await userEvent.click(await screen.findByRole("button", { name: "Supprimer Siège" }));
    const dialog = screen.getByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Annuler" }));
    expect(structures.deleteOne).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Supprimer Siège" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Supprimer" }));
    await waitFor(() => expect(structures.deleteOne).toHaveBeenCalledWith(1));
  });
});
