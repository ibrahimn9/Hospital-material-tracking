import { Link } from "react-router-dom";
import ChartCard from "../components/dashboard/ChartCard";
import StatCard from "../components/dashboard/StatCard";
import { useStateContext } from "../context/StateContext";
import { useDashboard } from "../hooks/useResource";
import { formatMonth } from "../utils/dates";
import { errorMessage } from "../utils/notify";
import { usePageTitle } from "../hooks/usePageTitle";

/**
 * The home of technicians and users: where the requests stand. The API
 * counts every request for staff and one's own for a user.
 */
const RequestsHome = ({ title, intro, link }) => {
  usePageTitle(title);
  const { userData } = useStateContext();
  const query = useDashboard();

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary">{title}</h1>
      <p className="text-gray-600 mb-6">
        Bonjour {userData?.prenom ?? userData?.username}, {intro}
      </p>
      {query.isPending && (
        <p className="text-gray-500" role="status">
          Chargement…
        </p>
      )}
      {query.isError && (
        <p className="text-red-700" role="alert">
          {errorMessage(query.error, "Impossible de charger les chiffres.")}
        </p>
      )}
      {query.data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="En attente" value={query.data.demandes.byStatus.en_attente} />
            <StatCard label="En cours" value={query.data.demandes.byStatus.en_cours} />
            <StatCard label="Terminées" value={query.data.demandes.byStatus.terminee} />
            <StatCard label="Rejetées" value={query.data.demandes.byStatus.rejetee} />
          </div>
          <ChartCard
            title="Demandes déposées par mois"
            className="mt-6"
            rows={query.data.demandes.perMonth.map((m) => ({ label: formatMonth(m.month), value: m.count }))}
          />
        </>
      )}
      <Link to={link.to} className="inline-block mt-6 px-4 py-2 rounded-md bg-primary text-white">
        {link.label}
      </Link>
    </div>
  );
};

export default RequestsHome;
