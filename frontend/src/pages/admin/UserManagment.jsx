import { UserTable } from "../../components";
import { useList } from "../../hooks/useResource";

const UserManagment = () => {
  const query = useList("comptes");

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary mb-8">Gestion des utilisateurs</h1>
      <UserTable query={query} />
    </div>
  );
};

export default UserManagment;
