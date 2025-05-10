import { useState } from "react";
import { Link } from "react-router-dom";
import { ListState, StatusBadge } from "../../components";
import RequestActionForm from "../../components/RequestActionForm";
import { STATUS_ORDER } from "../../constants/demandes";
import { useStateContext } from "../../context/StateContext";
import { useDemandeActions, useList } from "../../hooks/useResource";
import { formatDate } from "../../utils/dates";
import { notify } from "../../utils/notify";
import { fullName } from "../../utils/people";
import { downloadReportPdf } from "../../utils/reportPdf";
import { usePageTitle } from "../../hooks/usePageTitle";

// Where an item's page is, by the area the reader is in.
const MATERIAL_PAGE = { admin: "/admin/material-management", technicien: "/technicien/materials" };

const button = "px-3 py-2 rounded-md text-sm";

/** One request, with the steps its reader may take on it. */
const RequestCard = ({ demande, user }) => {
  // null, "reject" or "close": the form open on the card.
  const [form, setForm] = useState(null);
  const { take } = useDemandeActions();
  const canHandle = demande.assignedTo === user.id || user.type === "admin";
  const isOpen = demande.status === "en_attente" || (demande.status === "en_cours" && canHandle);

  const handleTake = async () => {
    try {
      await take.mutateAsync(demande.id);
      notify.success("Demande prise en charge.");
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <article
      className="bg-white shadow-md rounded-lg p-5 flex flex-col"
      aria-labelledby={`demande-${demande.id}`}
    >
      <div className="flex items-start justify-between gap-2">
        <h2 id={`demande-${demande.id}`} className="font-semibold">
          N° {demande.id} · {demande.type}
        </h2>
        <StatusBadge status={demande.status} />
      </div>
      <p className="text-sm text-gray-500">
        {fullName(demande.Compte)} · {formatDate(demande.date)}
      </p>
      {demande.Material && (
        <p className="mt-2 text-sm">
          Matériel :{" "}
          <Link
            to={`${MATERIAL_PAGE[user.type]}/${demande.Material.materialID}`}
            className="text-primary hover:underline"
          >
            {demande.Material.materialName}
          </Link>{" "}
          <span className="text-gray-500">({demande.Material.model})</span>
        </p>
      )}
      {demande.desc && <p className="mt-2 text-gray-700">{demande.desc}</p>}
      {demande.technicien && (
        <p className="mt-2 text-sm">
          <span className="text-gray-500">Technicien : </span>
          {fullName(demande.technicien)}
        </p>
      )}
      {demande.status === "rejetee" && demande.remarque && (
        <p className="mt-2 text-sm">
          <span className="text-gray-500">Motif du rejet : </span>
          {demande.remarque}
        </p>
      )}
      {demande.Rapport && (
        <div className="mt-3 rounded-md bg-gray-50 p-3 text-sm">
          <p className="text-gray-500">Rapport du {formatDate(demande.Rapport.date)}</p>
          <p className="whitespace-pre-line line-clamp-4">{demande.Rapport.context}</p>
          <button
            type="button"
            onClick={() => downloadReportPdf(demande).catch((error) => notify.error(error))}
            className="mt-2 text-primary hover:underline"
          >
            Télécharger le rapport (PDF)
          </button>
        </div>
      )}

      {form && <RequestActionForm demande={demande} mode={form} onDone={() => setForm(null)} />}
      {!form && isOpen && (
        <div className="mt-4 flex flex-wrap gap-2">
          {demande.status === "en_attente" && (
            <button
              type="button"
              onClick={handleTake}
              disabled={take.isPending}
              className={`${button} bg-primary text-white disabled:opacity-60`}
            >
              Prendre en charge
            </button>
          )}
          {demande.status === "en_cours" && (
            <button
              type="button"
              onClick={() => setForm("close")}
              className={`${button} bg-primary text-white`}
            >
              Clôturer
            </button>
          )}
          <button
            type="button"
            onClick={() => setForm("reject")}
            className={`${button} border border-red-300 text-red-700 hover:bg-red-50`}
          >
            Rejeter
          </button>
        </div>
      )}
    </article>
  );
};

/** The tabs over the list: what each one keeps. */
const TABS = [
  { key: "en_attente", label: "À traiter", keep: (d) => d.status === "en_attente" },
  {
    key: "mine",
    label: "Mes interventions",
    keep: (d, user) => d.status === "en_cours" && d.assignedTo === user.id,
  },
  { key: "en_cours", label: "En cours", keep: (d) => d.status === "en_cours" },
  { key: "terminee", label: "Terminées", keep: (d) => d.status === "terminee" },
  { key: "rejetee", label: "Rejetées", keep: (d) => d.status === "rejetee" },
  { key: "all", label: "Toutes", keep: () => true },
];

/** Every repair request, for technicians and administrators, by tab. */
const TechDemande = () => {
  usePageTitle("Demandes de réparation");
  const { userData } = useStateContext();
  const query = useList("demandes");
  const [tab, setTab] = useState("en_attente");
  const all = query.data ?? [];
  const current = TABS.find((t) => t.key === tab);
  const shown = all
    .filter((d) => current.keep(d, userData))
    .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status));

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary mb-6">Demandes de réparation</h1>
      <div role="group" aria-label="Filtrer les demandes" className="flex flex-wrap gap-2 mb-4">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`px-3 py-1.5 rounded-full border text-sm ${
              tab === t.key
                ? "bg-primary text-white border-primary"
                : "bg-white border-gray-300 hover:bg-gray-50"
            }`}
          >
            {t.label} <span className="opacity-75">({all.filter((d) => t.keep(d, userData)).length})</span>
          </button>
        ))}
      </div>
      <ListState query={{ ...query, data: shown }} empty="Aucune demande ici.">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {shown.map((demande) => (
            <RequestCard key={demande.id} demande={demande} user={userData} />
          ))}
        </div>
      </ListState>
    </div>
  );
};

export default TechDemande;
