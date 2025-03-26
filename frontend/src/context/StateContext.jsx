import { createContext, useContext, useState } from "react";

const Context = createContext();

/** The signed-in account; server data lives in the TanStack Query cache. */
export const StateContext = ({ children }) => {
  const [userData, setUserData] = useState();
  // False until the API said who is signed in (see App.jsx).
  const [sessionChecked, setSessionChecked] = useState(false);

  return (
    <Context.Provider value={{ userData, setUserData, sessionChecked, setSessionChecked }}>
      {children}
    </Context.Provider>
  );
};

export const useStateContext = () => useContext(Context);
