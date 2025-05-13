import { createContext, useContext, useState } from "react";

const Context = createContext();

/**
 * The signed-in account; server data lives in the TanStack Query cache.
 * `initialUser` starts it signed in, for tests.
 */
export const StateContext = ({ children, initialUser }) => {
  const [userData, setUserData] = useState(initialUser);
  // False until the API said who is signed in (see App.jsx).
  const [sessionChecked, setSessionChecked] = useState(initialUser !== undefined);

  return (
    <Context.Provider value={{ userData, setUserData, sessionChecked, setSessionChecked }}>
      {children}
    </Context.Provider>
  );
};

export const useStateContext = () => useContext(Context);
