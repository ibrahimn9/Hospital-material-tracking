import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ConfirmProvider } from "../context/ConfirmContext";
import { StateContext } from "../context/StateContext";

/** Accounts as GET /auth/me describes them. */
export const USERS = {
  admin: { id: 1, username: "admin", type: "admin", prenom: "Principal", nom: "Administrateur" },
  technicien: { id: 3, username: "technicien", type: "technicien", prenom: "Karim", nom: "Benali" },
  utilisateur: { id: 4, username: "utilisateur", type: "utilisateur", prenom: "Samia", nom: "Haddad" },
};

/**
 * Renders a piece of the app with what it runs in: a fresh query cache, the
 * signed-in `user` (null: nobody, once the session was checked), the confirm
 * dialog and a router at `route`. `routes` adds pages to land on.
 */
export const renderApp = (ui, options = {}) => {
  const { route = "/", path = "*", routes = null } = options;
  // undefined is a value of its own: the session is still being checked.
  const user = "user" in options ? options.user : USERS.admin;
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <StateContext initialUser={user}>
        <ConfirmProvider>
          <MemoryRouter initialEntries={[route]}>
            <Routes>
              <Route path={path} element={ui} />
              {routes}
            </Routes>
          </MemoryRouter>
        </ConfirmProvider>
      </StateContext>
    </QueryClientProvider>,
  );
};
