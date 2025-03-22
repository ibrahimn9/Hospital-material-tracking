import { useState } from "react";
import { StructureTable, ServiceTable, BureauTable, SalleTable } from "../../components";
import { useList } from "../../hooks/useResource";

const Structure = () => {
  const [navState, setNavState] = useState("Structure");

  const nav = ["Structure", "Service", "Bureau", "Salle"];

  const { data: structures = [] } = useList("structures");
  const { data: services = [] } = useList("services");
  const { data: bureaux = [] } = useList("bureaux");
  const { data: salles = [] } = useList("salles");

  return (
    <div className="p-4">
      <div className="flex w-full items-center justify-around border-b-[2px] border-gray-300 mb-4">
        {nav.map((n, index) => (
          <div
            key={index}
            onClick={() => setNavState(n)}
            className={`font-medium cursor-pointer ${
              navState === n ? "border-b-[3px] pb-1 border-primary text-primary" : ""
            }`}
          >
            {n}
          </div>
        ))}
      </div>
      {navState === "Structure" && <StructureTable structures={structures} />}
      {navState === "Service" && <ServiceTable services={services} structures={structures} />}
      {navState === "Bureau" && <BureauTable services={services} bureaux={bureaux} />}
      {navState === "Salle" && <SalleTable salles={salles} bureaux={bureaux} />}
    </div>
  );
};

export default Structure;
