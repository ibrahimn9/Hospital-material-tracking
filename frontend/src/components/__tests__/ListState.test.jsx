import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ListState from "../ListState";

const show = (query) =>
  render(
    <ListState query={query} empty="Aucune salle.">
      <p>rows</p>
    </ListState>,
  );

describe("ListState", () => {
  it("says the list is loading", () => {
    show({ isPending: true });
    expect(screen.getByRole("status")).toHaveTextContent("Chargement…");
  });

  it("shows the API's message and lets the reader retry", async () => {
    const refetch = vi.fn();
    show({ isError: true, error: { response: { data: { message: "Accès refusé" } } }, refetch });
    expect(screen.getByRole("alert")).toHaveTextContent("Accès refusé");
    await userEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(refetch).toHaveBeenCalled();
  });

  it("says when there is nothing, for a list or a page of one", () => {
    show({ data: [] });
    expect(screen.getByText("Aucune salle.")).toBeInTheDocument();
    show({ data: { data: [], meta: {} } });
    expect(screen.getAllByText("Aucune salle.")).toHaveLength(2);
  });

  it("shows the rows once there are some", () => {
    show({ data: [{ id: 1 }] });
    expect(screen.getByText("rows")).toBeInTheDocument();
  });
});
