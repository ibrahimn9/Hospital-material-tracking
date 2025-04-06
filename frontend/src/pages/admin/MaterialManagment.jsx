import { MaterialTable } from "../../components";
import { useList } from "../../hooks/useResource";

const MaterialManagment = () => {
  const query = useList("materials");

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary mb-8">Gestion des matériels</h1>
      <MaterialTable query={query} />
    </div>
  );
};

export default MaterialManagment;
