import { useState } from "react";
import { Link } from "react-router-dom";
import { pictureOf, stateOf } from "../constants/materials";
import { useConfirm } from "../context/ConfirmContext";
import { useResourceMutations } from "../hooks/useResource";
import { locationOf } from "../utils/location";
import { notify } from "../utils/notify";
import ListState from "./ListState";
import MaterialForm from "./MaterialForm";

/** A state as a coloured dot and its name. */
export const StateBadge = ({ name }) => {
  const state = stateOf(name);
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden="true" className="w-2 h-2 rounded-full" style={{ backgroundColor: state.color }} />
      {state.label}
    </span>
  );
};

/** The room of an item, and the structure, service and office above it. */
const Location = ({ material }) => {
  const { room, path } = locationOf(material);
  return (
    <>
      <p>{room}</p>
      <p className="text-sm text-gray-500">{path}</p>
    </>
  );
};

/**
 * The equipment of the inventory, with the forms to add, edit and remove.
 * `query` holds a list, or a page of it as { data, meta }.
 */
const MaterialTable = ({ query }) => {
  // null: no form; "new": the add form; a material: its edit form.
  const [form, setForm] = useState(null);
  const { remove } = useResourceMutations("materials");
  const confirm = useConfirm();
  const rows = Array.isArray(query.data) ? query.data : (query.data?.data ?? []);

  const handleDelete = async (material) => {
    const ok = await confirm({
      title: `Supprimer « ${material.materialName} » ?`,
      message: "Ses demandes restent, mais ne seront plus liées à un matériel.",
    });
    if (!ok) return;
    try {
      await remove.mutateAsync(material.materialID);
      if (form?.materialID === material.materialID) setForm(null);
      notify.success("Matériel supprimé.");
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <div>
      {form ? (
        <MaterialForm editing={form === "new" ? null : form} onDone={() => setForm(null)} />
      ) : (
        <button
          type="button"
          onClick={() => setForm("new")}
          className="mb-4 px-4 py-2 rounded-md bg-primary text-white"
        >
          Ajouter un matériel
        </button>
      )}
      <div className="overflow-x-auto bg-white rounded-lg shadow-md">
        <ListState query={query} empty="Aucun matériel ne correspond.">
          <table className="w-full min-w-[900px] border-collapse">
            <caption className="sr-only">Inventaire du matériel</caption>
            <thead>
              <tr className="border-b border-lightGray text-left">
                <th scope="col" className="p-3 font-medium">
                  Matériel
                </th>
                <th scope="col" className="p-3 font-medium">
                  Emplacement
                </th>
                <th scope="col" className="p-3 font-medium">
                  Type
                </th>
                <th scope="col" className="p-3 font-medium">
                  État
                </th>
                <th scope="col" className="p-3 font-medium text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((material) => (
                <tr key={material.materialID} className="border-b border-lightGray last:border-0">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={pictureOf(material.type)}
                        className="w-12 h-12 object-contain shrink-0"
                        alt=""
                      />
                      <div>
                        <Link to={String(material.materialID)} className="text-primary hover:underline">
                          {material.materialName}
                        </Link>
                        <p className="text-sm text-gray-500">{material.model}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <Location material={material} />
                  </td>
                  <td className="p-3">{material.type}</td>
                  <td className="p-3">
                    <StateBadge name={material.State?.stateName} />
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setForm(material)}
                        className="px-3 py-1 rounded-md border border-gray-300 hover:bg-gray-50"
                        aria-label={`Modifier ${material.materialName}`}
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(material)}
                        className="px-3 py-1 rounded-md border border-red-300 text-red-700 hover:bg-red-50"
                        aria-label={`Supprimer ${material.materialName}`}
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ListState>
      </div>
    </div>
  );
};

export default MaterialTable;
