import { screen } from "@testing-library/react";
import { Route, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";
import RequireRole from "../RequireRole";
import { renderApp, USERS } from "../../test/render";

const Where = ({ name }) => {
  const { state } = useLocation();
  return <p>{`${name}${state?.from ? ` from ${state.from}` : ""}`}</p>;
};

const routes = [
  <Route key="login" path="/" element={<Where name="sign-in" />} />,
  <Route key="tech" path="/technicien" element={<Where name="technician area" />} />,
];

const guarded = (
  <RequireRole role="admin">
    <p>admin page</p>
  </RequireRole>
);

describe("RequireRole", () => {
  it("shows the page to an account of its role", () => {
    renderApp(guarded, { user: USERS.admin, route: "/admin", path: "/admin" });
    expect(screen.getByText("admin page")).toBeInTheDocument();
  });

  it("sends a visitor to sign in, remembering the page", () => {
    renderApp(guarded, { user: null, route: "/admin", path: "/admin", routes });
    expect(screen.getByText("sign-in from /admin")).toBeInTheDocument();
  });

  it("sends another account to its own area", () => {
    renderApp(guarded, { user: USERS.technicien, route: "/admin", path: "/admin", routes });
    expect(screen.getByText("technician area")).toBeInTheDocument();
  });

  it("waits while the session is being checked", () => {
    renderApp(guarded, { user: undefined, route: "/admin", path: "/admin", routes });
    expect(screen.getByRole("status")).toHaveTextContent("Chargement…");
  });
});
