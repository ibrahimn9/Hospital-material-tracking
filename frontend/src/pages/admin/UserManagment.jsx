import { UserTable } from "../../components";
import { useList } from "../../hooks/useResource";
import { usePageTitle } from "../../hooks/usePageTitle";

const UserManagment = () => {
  usePageTitle("Utilisateurs");
  const query = useList("comptes");

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary mb-8">Gestion des utilisateurs</h1>
      <UserTable query={query} />
    </div>
  );
};

export default UserManagment;
