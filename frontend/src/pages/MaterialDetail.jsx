import { Link, useParams } from "react-router-dom";
import { StateBadge } from "../components/MaterialTable";
import { STATUS_LABELS } from "../constants/demandes";
import { pictureOf } from "../constants/materials";
import { useMaterialHistory, useOne } from "../hooks/useResource";
import { formatDate, formatDateTime } from "../utils/dates";
import { locationOf } from "../utils/location";
import { errorMessage } from "../utils/notify";
import { fullName } from "../utils/people";

const STATUS_STYLES = {
  en_attente: "bg-yellow-100 text-yellow-800",
  en_cours: "bg-blue-100 text-blue-800",
  terminee: "bg-green-100 text-green-800",
  rejetee: "bg-gray-200 text-gray-700",
};

const Detail = ({ label, children }) => (
  <div>
    <dt className="text-sm text-gray-500">{label}</dt>
    <dd>{children}</dd>
  </div>
);

/** One request of the history: what was asked, who handled it, how it ended. */
const HistoryEntry = ({ demande }) => (
  <li className="border-l-2 border-primary/40 pl-4 pb-6 last:pb-0">
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-medium">{demande.type}</span>
      <span className={`px-2 py-0.5 rounded-full text-xs ${STATUS_STYLES[demande.status] ?? ""}`}>
        {STATUS_LABELS[demande.status] ?? demande.status}
      </span>
      <span className="text-sm text-gray-500">déposée le {formatDate(demande.date)}</span>
    </div>
    {demande.desc && <p className="mt-1 text-gray-700">{demande.desc}</p>}
    <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
      {demande.technicien && <Detail label="Technicien">{fullName(demande.technicien)}</Detail>}
      {demande.takenAt && <Detail label="Prise en charge">{formatDateTime(demande.takenAt)}</Detail>}
      {demande.closedAt && <Detail label="Clôture">{formatDateTime(demande.closedAt)}</Detail>}
    </dl>
    {demande.status === "rejetee" && demande.remarque && (
      <p className="mt-2 text-sm">
        <span className="text-gray-500">Motif du rejet : </span>
        {demande.remarque}
      </p>
    )}
    {demande.Rapport && (
      <div className="mt-2 rounded-md bg-gray-50 p-3 text-sm">
        <p className="text-gray-500">Rapport du {formatDate(demande.Rapport.date)}</p>
        <p className="whitespace-pre-line">{demande.Rapport.context}</p>
      </div>
    )}
  </li>
);

/** A piece of equipment: where it stands, who is in charge, and its repair history. */
const MaterialDetail = () => {
  const { id } = useParams();
  const material = useOne("materials", id);
  const history = useMaterialHistory(id);

  if (material.isPending) return <p className="p-4 text-gray-500">Chargement…</p>;
  if (material.isError) {
    return (
      <div className="p-4" role="alert">
        <p className="text-red-700">{errorMessage(material.error, "Impossible de charger ce matériel.")}</p>
        <Link to=".." relative="path" className="text-primary underline">
          Retour à la liste
        </Link>
      </div>
    );
  }

  const item = material.data;
  const { room, path } = locationOf(item);

  return (
    <div className="p-4">
      <Link to=".." relative="path" className="text-primary hover:underline">
        ← Retour à la liste
      </Link>
      <section className="mt-4 bg-white rounded-lg shadow-md p-6 flex flex-col gap-6 sm:flex-row">
        <img src={pictureOf(item.type)} alt="" className="w-32 h-32 object-contain self-center" />
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-primary">{item.materialName}</h1>
          <p className="text-gray-600">
            {item.type} · {item.model}
          </p>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Detail label="État">
              <StateBadge name={item.State?.stateName} />
            </Detail>
            <Detail label="Emplacement">
              {room}
              {path && <span className="block text-sm text-gray-500">{path}</span>}
            </Detail>
            <Detail label="Responsable">{fullName(item.Compte)}</Detail>
            <Detail label="Ajouté le">{formatDate(item.createdAt)}</Detail>
          </dl>
          {item.desc && <p className="mt-4 text-gray-700">{item.desc}</p>}
        </div>
      </section>

      <section className="mt-6 bg-white rounded-lg shadow-md p-6" aria-labelledby="history-title">
        <h2 id="history-title" className="text-lg font-semibold mb-4">
          Historique des demandes
        </h2>
        {history.isPending && <p className="text-gray-500">Chargement…</p>}
        {history.isError && <p className="text-red-700">{errorMessage(history.error)}</p>}
        {history.data?.length === 0 && <p className="text-gray-500">Aucune demande pour ce matériel.</p>}
        {history.data?.length > 0 && (
          <ol>
            {history.data.map((demande) => (
              <HistoryEntry key={demande.id} demande={demande} />
            ))}
          </ol>
        )}
      </section>
    </div>
  );
};

export default MaterialDetail;
