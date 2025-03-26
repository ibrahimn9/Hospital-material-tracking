import React, { useEffect, useState, useRef } from "react";
import { BarChart, MaterialStats, UserDemandeTable } from "../../components";

import { useStateContext } from "../../context/StateContext";

import { useList } from "../../hooks/useResource";

const STATUS_ORDER = ["en_attente", "en_cours", "terminee", "rejetee"];

const UserDemande = () => {
  const { userData } = useStateContext();

  const { data = [] } = useList("demandes");
  // Open requests first, then the closed ones.
  const demandes = [...data].sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status));

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary mb-8">Gestion de demandes</h1>
      <UserDemandeTable demandes={demandes?.filter((demande) => demande.idCompte == userData?.id)} />
    </div>
  );
};

export default UserDemande;
