import { useState } from "react";
import { ListState, MaterialItem, Pagination } from "../../components";
import { useStateContext } from "../../context/StateContext";
import { usePage } from "../../hooks/useResource";
import { usePageTitle } from "../../hooks/usePageTitle";

const PAGE_SIZE = 12;

/**
 * The equipment the signed-in account is in charge of. Technicians open an
 * item's page from its card: its history is for staff.
 */
const UserMaterial = () => {
  usePageTitle("Mes matériels");
  const { userData } = useStateContext();
  const [page, setPage] = useState(1);
  const query = usePage("materials", { respID: userData?.id, page, pageSize: PAGE_SIZE });
  const linksToDetail = userData?.type === "technicien";

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary mb-8">Mes matériels</h1>
      <ListState query={query} empty="Aucun matériel ne vous est confié.">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {query.data?.data.map((material) => (
            <MaterialItem
              key={material.materialID}
              material={material}
              to={linksToDetail ? String(material.materialID) : undefined}
            />
          ))}
        </div>
      </ListState>
      <Pagination meta={query.data?.meta} onPage={setPage} />
    </div>
  );
};

export default UserMaterial;
