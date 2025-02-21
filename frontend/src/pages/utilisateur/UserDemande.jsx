import React, { useEffect, useState, useRef } from "react";
import {
  UserSideBar,
  NavBar,
  BarChart,
  MaterialStats,
  UserDemandeTable,
} from "../../components";

import { useStateContext } from "../../context/StateContext";

import demandeService from "../../services/demande";

const STATUS_ORDER = ["en_attente", "en_cours", "terminee", "rejetee"];

const UserDemande = () => {
  const {
    selectedItem,
    setSelectedItem,
    userData,
    setUserData,
    refetchDemandes,
    setRefetchDemandes,
  } = useStateContext();

  useEffect(() => {
    setSelectedItem(2);
  }, []);

  // fetch demandes

  const [demandes, setDemandes] = useState([]);

  const fetchAll = async () => {
    const res = await demandeService.getAll();
    // Open requests first, then the closed ones.
    const sortedDemandes = res.data.sort(
      (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)
    );
    setDemandes(sortedDemandes);
  };

  useEffect(() => {
    fetchAll();
  }, [refetchDemandes]);

  return (
    <div className="relative pb-10 bg-[#f5f5f5] w-full overflow-hidden min-h-screen">
      <UserSideBar />
      <div className="relative sm:ml-[200px] md:ml-[320px]">
        <NavBar />
        <div className="p-4">
          <h1 className="text-2xl font-bold text-primary mb-8">
            Gestion de demandes
          </h1>
          <UserDemandeTable
            demandes={demandes?.filter(
              (demande) => demande.idCompte == userData?.id
            )}
          />
        </div>
      </div>
    </div>
  );
};

export default UserDemande;
