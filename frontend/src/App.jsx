import React from "react";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Authentication } from "./pages";
import AdminHome from "./pages/admin/Home";
import { MaterialManagment, UserManagment, Structure } from "./pages/admin";
import UserHome from "./pages/utilisateur/Home";
import { UserMaterial, UserDemande } from "./pages/utilisateur";
import TechHome from "./pages/technicien/Home";
import { TechMaterial, TechDemande } from "./pages/technicien";
import auth from "./services/auth";
import { useStateContext } from "./context/StateContext";

const App = () => {
  const { userData, setUserData } = useStateContext();

  // Restores the session after a reload: the cookie is out of reach of
  // scripts, so the API says who is signed in (401 when nobody is).
  useEffect(() => {
    if (userData?.id) return;
    auth
      .me()
      .then((res) => setUserData(res.data.data.user))
      .catch(() => {});
  }, []);

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<Authentication />} />

        <Route path="/admin/:id" element={<AdminHome />} />
        <Route
          path="/admin/:id/material-management"
          element={<MaterialManagment />}
        />
        <Route
          path="/admin/:id/user-management"
          element={<UserManagment />}
        />
        <Route
          path="/admin/:id/room-department-management"
          element={<Structure />}
        />

        <Route path="/utilisateur/:id" element={<UserHome />} />
        <Route
          path="/utilisateur/:id/materials"
          element={<UserMaterial />}
        />
        <Route
          path="/utilisateur/:id/demandes"
          element={<UserDemande />}
        />

        <Route path="/technicien/:id" element={<TechHome />} />
        <Route
          path="/technicien/:id/materials"
          element={<UserMaterial />}
        />
        <Route
          path="/technicien/:id/demandes"
          element={<TechDemande />}
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
