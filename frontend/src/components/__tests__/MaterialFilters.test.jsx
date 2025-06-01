import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import resources from "../../services";
import { renderApp } from "../../test/render";
import MaterialFilters from "../MaterialFilters";

vi.mock("../../services", () => ({
  default: { structures: { getAll: vi.fn() }, services: { getAll: vi.fn() } },
}));

const { structures, services } = resources;

/** The filters as a page holds them, with every change it was given. */
const Page = ({ initial = {}, changes }) => {
  const [value, setValue] = useState(initial);
  return (
    <MaterialFilters
      value={value}
      onChange={(next) => {
        changes.push(next);
        setValue(next);
      }}
    />
  );
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(structures.getAll).mockResolvedValue({
    data: [
      { structureID: 1, structureName: "Hôpital central" },
      { structureID: 2, structureName: "Annexe nord" },
    ],
  });
  vi.mocked(services.getAll).mockResolvedValue({
    data: [
      { servID: 10, serviceName: "Radiologie", structureID: 1 },
      { servID: 11, serviceName: "Urgences", structureID: 1 },
      { servID: 20, serviceName: "Pédiatrie", structureID: 2 },
    ],
  });
});

describe("MaterialFilters", () => {
  it("passes on a chosen type and state, and clears them with « all »", async () => {
    const changes = [];
    renderApp(<Page changes={changes} />);
    await userEvent.selectOptions(screen.getByLabelText("Type"), "Imprimante");
    await userEvent.selectOptions(screen.getByLabelText("État"), "Actif");
    await userEvent.selectOptions(screen.getByLabelText("Type"), "Tous les types");
    expect(changes).toEqual([
      { type: "Imprimante" },
      { type: "Imprimante", stateID: "1" },
      { type: undefined, stateID: "1" },
    ]);
  });

  it("offers the services of the chosen structure only, and drops one of another", async () => {
    const changes = [];
    renderApp(<Page changes={changes} />);
    const service = screen.getByLabelText("Service");
    await within(service).findByRole("option", { name: "Pédiatrie" });

    await userEvent.selectOptions(await screen.findByLabelText("Structure"), "Hôpital central");
    expect(
      within(service)
        .getAllByRole("option")
        .map((o) => o.textContent),
    ).toEqual(["Tous les services", "Radiologie", "Urgences"]);

    await userEvent.selectOptions(service, "Urgences");
    await userEvent.selectOptions(screen.getByLabelText("Structure"), "Annexe nord");
    expect(changes.at(-1)).toEqual({ structureID: "2", servID: undefined });
  });

  it("searches once the typing has settled, without the spaces around", async () => {
    const changes = [];
    renderApp(<Page changes={changes} />);
    await userEvent.type(screen.getByRole("searchbox", { name: "Rechercher" }), " optiplex ");
    await waitFor(() => expect(changes).toEqual([{ q: "optiplex" }]));
  });

  it("starts from the search in the address, and clears it when emptied", async () => {
    const changes = [];
    renderApp(<Page initial={{ q: "zebra" }} changes={changes} />);
    const search = screen.getByRole("searchbox", { name: "Rechercher" });
    expect(search).toHaveValue("zebra");
    await userEvent.clear(search);
    await waitFor(() => expect(changes).toEqual([{ q: undefined }]));
  });
});
