import React, { useEffect, useState, useRef } from "react";
import { BarChart, MaterialStats, UserDemandeTable } from "../../components";

import { useStateContext } from "../../context/StateContext";

import demandeService from "../../services/demande";

const STATUS_ORDER = ["en_attente", "en_cours", "terminee", "rejetee"];

const UserDemande = () => {
  const { userData, setUserData, refetchDemandes, setRefetchDemandes } = useStateContext();

  // fetch demandes

  const [demandes, setDemandes] = useState([]);

  const fetchAll = async () => {
    const res = await demandeService.getAll();
    // Open requests first, then the closed ones.
    const sortedDemandes = res.data.sort(
      (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
    );
    setDemandes(sortedDemandes);
  };

  useEffect(() => {
    fetchAll();
  }, [refetchDemandes]);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary mb-8">Gestion de demandes</h1>
      <UserDemandeTable demandes={demandes?.filter((demande) => demande.idCompte == userData?.id)} />
    </div>
  );
};

export default UserDemande;
