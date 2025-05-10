import { UserDemandeTable } from "../../components";
import { useList } from "../../hooks/useResource";
import { usePageTitle } from "../../hooks/usePageTitle";

// The API sends a user their own requests only.
const UserDemande = () => {
  usePageTitle("Mes demandes");
  const query = useList("demandes");

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary mb-8">Mes demandes</h1>
      <UserDemandeTable query={query} />
    </div>
  );
};

export default UserDemande;
