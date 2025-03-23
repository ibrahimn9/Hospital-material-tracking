import React, { useEffect, useState, useRef } from "react";
import { useList } from "../../hooks/useResource";
import { BarChart, MaterialStats, MaterialItem } from "../../components";

import { useStateContext } from "../../context/StateContext";

const UserMaterial = () => {
  const { userData, setUserData } = useStateContext();

  // fetch materials

  const { data: materials = [] } = useList("materials");

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary mb-8">Mes Matériaux</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 ml-2">
        {materials
          ?.filter((material) => material.respID === userData?.id)
          .map((material, index) => (
            <MaterialItem key={index} material={material} />
          ))}
      </div>
    </div>
  );
};

export default UserMaterial;
