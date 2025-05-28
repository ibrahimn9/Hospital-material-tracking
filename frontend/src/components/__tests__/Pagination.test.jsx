import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Pagination from "../Pagination";

describe("Pagination", () => {
  it("says where the reader stands", () => {
    render(<Pagination meta={{ page: 2, pages: 3, total: 41 }} onPage={() => {}} />);
    expect(screen.getByText("Page 2 sur 3 · 41 résultats")).toBeInTheDocument();
  });

  it("asks for the page before or after", async () => {
    const onPage = vi.fn();
    render(<Pagination meta={{ page: 2, pages: 3, total: 41 }} onPage={onPage} />);
    await userEvent.click(screen.getByRole("button", { name: "Précédente" }));
    await userEvent.click(screen.getByRole("button", { name: "Suivante" }));
    expect(onPage.mock.calls).toEqual([[1], [3]]);
  });

  it("disables the way out at either end", () => {
    const { rerender } = render(<Pagination meta={{ page: 1, pages: 2, total: 30 }} onPage={() => {}} />);
    expect(screen.getByRole("button", { name: "Précédente" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Suivante" })).toBeEnabled();

    rerender(<Pagination meta={{ page: 2, pages: 2, total: 30 }} onPage={() => {}} />);
    expect(screen.getByRole("button", { name: "Suivante" })).toBeDisabled();
  });

  it("speaks of one result in the singular", () => {
    render(<Pagination meta={{ page: 1, pages: 1, total: 1 }} onPage={() => {}} />);
    expect(screen.getByText("Page 1 sur 1 · 1 résultat")).toBeInTheDocument();
  });

  it("shows nothing for an empty list or before the first answer", () => {
    const { container, rerender } = render(
      <Pagination meta={{ page: 1, pages: 0, total: 0 }} onPage={() => {}} />,
    );
    expect(container).toBeEmptyDOMElement();
    rerender(<Pagination onPage={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });
});
