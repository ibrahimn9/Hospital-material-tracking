import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderApp } from "../../test/render";
import MaterialTable from "../MaterialTable";

vi.mock("../../services", () => ({ default: { materials: {}, salles: {}, comptes: {} } }));

const page = {
  data: [
    {
      materialID: 12,
      materialName: "Console scanner",
      model: "HP Z2",
      type: "Ordinateur",
      State: { stateName: "maintenance" },
      Salle: {
        salleName: "Salle 3",
        Bureau: {
          bureauName: "Scanner",
          Service: { serviceName: "Imagerie", Structure: { structureName: "Siège" } },
        },
      },
    },
  ],
  meta: { page: 1, pages: 1, total: 1 },
};

describe("MaterialTable", () => {
  it("shows each item with its model, place and state, and links to its page", () => {
    renderApp(<MaterialTable query={{ data: page }} />, {
      route: "/admin/material-management",
      path: "/admin/material-management",
    });
    const row = screen.getByRole("row", { name: /Console scanner/ });
    expect(within(row).getByText("HP Z2")).toBeInTheDocument();
    expect(within(row).getByText("Salle 3")).toBeInTheDocument();
    expect(within(row).getByText("Siège › Imagerie › Scanner")).toBeInTheDocument();
    expect(within(row).getByText("En maintenance")).toBeInTheDocument();
    expect(within(row).getByRole("link", { name: "Console scanner" })).toHaveAttribute(
      "href",
      "/admin/material-management/12",
    );
  });

  it("says when no item matches", () => {
    renderApp(<MaterialTable query={{ data: { data: [], meta: { total: 0 } } }} />);
    expect(screen.getByText("Aucun matériel ne correspond.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
