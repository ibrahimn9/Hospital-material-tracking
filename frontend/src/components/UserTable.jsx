import { useState } from "react";
import { roleLabel } from "../constants/accounts";
import { useConfirm } from "../context/ConfirmContext";
import { useStateContext } from "../context/StateContext";
import { useResourceMutations } from "../hooks/useResource";
import { formatDate } from "../utils/dates";
import { notify } from "../utils/notify";
import { fullName } from "../utils/people";
import AccountForm from "./AccountForm";
import ListState from "./ListState";

/** The accounts, with the forms to create, edit and remove them. */
const UserTable = ({ query }) => {
  // null: no form; "new": the create form; an account: its edit form.
  const [form, setForm] = useState(null);
  const { remove } = useResourceMutations("comptes");
  const { userData } = useStateContext();
  const confirm = useConfirm();

  const handleDelete = async (compte) => {
    const ok = await confirm({
      title: `Supprimer le compte « ${compte.username} » ?`,
      message:
        "La personne ne pourra plus se connecter. Le matériel dont elle a la charge bloque la suppression.",
    });
    if (!ok) return;
    try {
      await remove.mutateAsync(compte.userId);
      if (form?.userId === compte.userId) setForm(null);
      notify.success("Compte supprimé.");
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <div>
      {form ? (
        <AccountForm editing={form === "new" ? null : form} onDone={() => setForm(null)} />
      ) : (
        <button
          type="button"
          onClick={() => setForm("new")}
          className="mb-4 px-4 py-2 rounded-md bg-primary text-white"
        >
          Créer un compte
        </button>
      )}
      <div className="overflow-x-auto bg-white rounded-lg shadow-md">
        <ListState query={query} empty="Aucun compte pour le moment.">
          <table className="w-full min-w-[700px] border-collapse">
            <caption className="sr-only">Comptes</caption>
            <thead>
              <tr className="border-b border-lightGray text-left">
                <th scope="col" className="p-3 font-medium">
                  Nom
                </th>
                <th scope="col" className="p-3 font-medium">
                  Nom d&apos;utilisateur
                </th>
                <th scope="col" className="p-3 font-medium">
                  Rôle
                </th>
                <th scope="col" className="p-3 font-medium">
                  Date de naissance
                </th>
                <th scope="col" className="p-3 font-medium text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {query.data?.map((compte) => {
                const isSelf = compte.userId === userData?.id;
                return (
                  <tr key={compte.userId} className="border-b border-lightGray last:border-0">
                    <td className="p-3">
                      {fullName(compte)}
                      {isSelf && <span className="ml-2 text-sm text-gray-500">(vous)</span>}
                    </td>
                    <td className="p-3">{compte.username}</td>
                    <td className="p-3">{roleLabel(compte.Type?.TypeName)}</td>
                    <td className="p-3">{formatDate(compte.Personne?.date_naissance)}</td>
                    <td className="p-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setForm(compte)}
                          className="px-3 py-1 rounded-md border border-gray-300 hover:bg-gray-50"
                          aria-label={`Modifier ${compte.username}`}
                        >
                          Modifier
                        </button>
                        {/* The API refuses it too: nobody deletes their own account. */}
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => handleDelete(compte)}
                            className="px-3 py-1 rounded-md border border-red-300 text-red-700 hover:bg-red-50"
                            aria-label={`Supprimer ${compte.username}`}
                          >
                            Supprimer
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </ListState>
      </div>
    </div>
  );
};

export default UserTable;
