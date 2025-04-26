import { useState } from "react";
import { STATUS_ORDER } from "../constants/demandes";
import { useConfirm } from "../context/ConfirmContext";
import { useResourceMutations } from "../hooks/useResource";
import { formatDate } from "../utils/dates";
import { notify } from "../utils/notify";
import { fullName } from "../utils/people";
import { downloadReportPdf } from "../utils/reportPdf";
import ListState from "./ListState";
import RequestForm from "./RequestForm";
import StatusBadge from "./StatusBadge";

/** What came of a request: its report, the reason it was refused, or nothing yet. */
const Outcome = ({ demande }) => {
  if (demande.Rapport) {
    return (
      <button
        type="button"
        onClick={() =>
          downloadReportPdf(demande).catch((error) => notify.error(error, "Le PDF n'a pas pu être créé."))
        }
        className="px-3 py-1 rounded-md border border-primary text-primary hover:bg-primary/5 whitespace-nowrap"
        aria-label={`Télécharger le rapport de la demande ${demande.id}`}
      >
        Rapport PDF
      </button>
    );
  }
  if (demande.status === "rejetee") return <span className="text-sm">{demande.remarque}</span>;
  return <span className="text-gray-500">—</span>;
};

/** One's own repair requests, open ones first, with the form to file one. */
const UserDemandeTable = ({ query }) => {
  const [adding, setAdding] = useState(false);
  const { remove } = useResourceMutations("demandes");
  const confirm = useConfirm();
  const demandes = [...(query.data ?? [])].sort(
    (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
  );

  const handleWithdraw = async (demande) => {
    const ok = await confirm({
      title: `Retirer la demande n° ${demande.id} ?`,
      message: "Elle ne sera plus traitée.",
      confirmLabel: "Retirer",
    });
    if (!ok) return;
    try {
      await remove.mutateAsync(demande.id);
      notify.success("Demande retirée.");
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <div>
      {adding ? (
        <RequestForm onDone={() => setAdding(false)} />
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="mb-4 px-4 py-2 rounded-md bg-primary text-white"
        >
          Nouvelle demande
        </button>
      )}
      <div className="overflow-x-auto bg-white rounded-lg shadow-md">
        <ListState query={query} empty="Vous n'avez déposé aucune demande.">
          <table className="w-full min-w-[800px] border-collapse">
            <caption className="sr-only">Mes demandes de réparation</caption>
            <thead>
              <tr className="border-b border-lightGray text-left">
                {["N°", "Matériel", "Déposée le", "Statut", "Technicien", "Suite donnée"].map((label) => (
                  <th key={label} scope="col" className="p-3 font-medium">
                    {label}
                  </th>
                ))}
                <th scope="col" className="p-3 font-medium text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {demandes.map((demande) => (
                <tr key={demande.id} className="border-b border-lightGray last:border-0 align-top">
                  <td className="p-3">{demande.id}</td>
                  <td className="p-3">
                    <p>{demande.Material?.materialName ?? demande.type}</p>
                    {demande.desc && <p className="text-sm text-gray-500">{demande.desc}</p>}
                  </td>
                  <td className="p-3 whitespace-nowrap">{formatDate(demande.date)}</td>
                  <td className="p-3">
                    <StatusBadge status={demande.status} />
                  </td>
                  <td className="p-3">{demande.technicien ? fullName(demande.technicien) : "—"}</td>
                  <td className="p-3">
                    <Outcome demande={demande} />
                  </td>
                  <td className="p-3 text-right">
                    {demande.status === "en_attente" && (
                      <button
                        type="button"
                        onClick={() => handleWithdraw(demande)}
                        className="px-3 py-1 rounded-md border border-red-300 text-red-700 hover:bg-red-50"
                        aria-label={`Retirer la demande ${demande.id}`}
                      >
                        Retirer
                      </button>
                    )}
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

export default UserDemandeTable;
