import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Authentication } from "./pages";
import AppLayout from "./layouts/AppLayout";
import RequireRole from "./components/RequireRole";
import NotFound from "./pages/NotFound";
import MaterialDetail from "./pages/MaterialDetail";
import Profile from "./pages/Profile";
import AdminHome from "./pages/admin/Home";
import { MaterialManagment, UserManagment, Structure } from "./pages/admin";
import UserHome from "./pages/utilisateur/Home";
import { UserMaterial, UserDemande } from "./pages/utilisateur";
import TechHome from "./pages/technicien/Home";
import { TechDemande } from "./pages/technicien";
import auth from "./services/auth";
import { useStateContext } from "./context/StateContext";

const App = () => {
  const { setUserData, setSessionChecked } = useStateContext();

  // Restores the session after a reload: the cookie is out of reach of
  // scripts, so the API says who is signed in (401 when nobody is).
  useEffect(() => {
    auth
      .me()
      .then((res) => setUserData(res.data.data.user))
      .catch(() => {})
      .finally(() => setSessionChecked(true));
  }, [setUserData, setSessionChecked]);

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<Authentication />} />

        <Route
          path="/admin"
          element={
            <RequireRole role="admin">
              <AppLayout />
            </RequireRole>
          }
        >
          <Route index element={<AdminHome />} />
          <Route path="profil" element={<Profile />} />
          <Route path="material-management" element={<MaterialManagment />} />
          <Route path="material-management/:id" element={<MaterialDetail />} />
          <Route path="user-management" element={<UserManagment />} />
          <Route path="room-department-management" element={<Structure />} />
          <Route path="demandes" element={<TechDemande />} />
        </Route>

        <Route
          path="/utilisateur"
          element={
            <RequireRole role="utilisateur">
              <AppLayout />
            </RequireRole>
          }
        >
          <Route index element={<UserHome />} />
          <Route path="profil" element={<Profile />} />
          <Route path="materials" element={<UserMaterial />} />
          <Route path="demandes" element={<UserDemande />} />
        </Route>

        <Route
          path="/technicien"
          element={
            <RequireRole role="technicien">
              <AppLayout />
            </RequireRole>
          }
        >
          <Route index element={<TechHome />} />
          <Route path="profil" element={<Profile />} />
          <Route path="materials" element={<UserMaterial />} />
          <Route path="materials/:id" element={<MaterialDetail />} />
          <Route path="demandes" element={<TechDemande />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
