import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import auth from "../../services/auth";
import { renderApp, USERS } from "../../test/render";
import Authentication from "../Authentication";

vi.mock("../../services/auth", () => ({ default: { login: vi.fn() } }));

const signIn = async (username, password) => {
  if (username) await userEvent.type(screen.getByLabelText("Nom d'utilisateur"), username);
  if (password) await userEvent.type(screen.getByLabelText("Mot de passe"), password);
  await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));
};

const areas = [
  <Route key="tech" path="/technicien" element={<p>technician home</p>} />,
  <Route key="mats" path="/technicien/materials" element={<p>technician equipment</p>} />,
];

beforeEach(() => vi.clearAllMocks());

describe("the sign-in page", () => {
  it("asks for both fields before calling the API", async () => {
    renderApp(<Authentication />, { user: null, path: "/" });
    await signIn("", "");
    expect(await screen.findByText("Entrez votre nom d'utilisateur.")).toBeInTheDocument();
    expect(screen.getByText("Entrez votre mot de passe.")).toBeInTheDocument();
    expect(auth.login).not.toHaveBeenCalled();
  });

  it("shows why the API refused", async () => {
    auth.login.mockRejectedValue({ response: { status: 401, data: { message: "Identifiants incorrects" } } });
    renderApp(<Authentication />, { user: null, path: "/" });
    await signIn("technicien", "nope");
    expect(await screen.findByRole("alert")).toHaveTextContent("Identifiants incorrects");
  });

  it("says so when the server does not answer", async () => {
    auth.login.mockRejectedValue({ request: {} });
    renderApp(<Authentication />, { user: null, path: "/" });
    await signIn("technicien", "Demo12345");
    expect(await screen.findByRole("alert")).toHaveTextContent("Le serveur ne répond pas.");
  });

  it("opens the account's area once signed in", async () => {
    auth.login.mockResolvedValue({ data: { data: { user: USERS.technicien } } });
    renderApp(<Authentication />, { user: null, path: "/", routes: areas });
    await signIn("technicien", "Demo12345");
    expect(await screen.findByText("technician home")).toBeInTheDocument();
    expect(auth.login).toHaveBeenCalledWith({ username: "technicien", password: "Demo12345" });
  });

  it("goes back to the page asked for when it is in the account's area", async () => {
    auth.login.mockResolvedValue({ data: { data: { user: USERS.technicien } } });
    renderApp(<Authentication />, {
      user: null,
      path: "/",
      route: { pathname: "/", state: { from: "/technicien/materials" } },
      routes: areas,
    });
    await signIn("technicien", "Demo12345");
    await waitFor(() => expect(screen.getByText("technician equipment")).toBeInTheDocument());
  });
});
