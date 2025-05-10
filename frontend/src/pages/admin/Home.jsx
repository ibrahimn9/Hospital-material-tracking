import { BsPcDisplay } from "react-icons/bs";
import { FaToolbox } from "react-icons/fa";
import { HiServerStack } from "react-icons/hi2";
import { MdAssignmentLate } from "react-icons/md";
import ChartCard from "../../components/dashboard/ChartCard";
import StatCard from "../../components/dashboard/StatCard";
import { stateOf } from "../../constants/materials";
import { useDashboard } from "../../hooks/useResource";
import { formatMonth } from "../../utils/dates";
import { errorMessage } from "../../utils/notify";
import { usePageTitle } from "../../hooks/usePageTitle";

const percent = (part, total) => (total ? `${Math.round((part * 100) / total)} %` : "—");

/** The administrator's home: the inventory and the requests at a glance. */
const Home = () => {
  usePageTitle("Tableau de bord");
  const query = useDashboard();

  if (query.isPending)
    return (
      <p className="p-4 text-gray-500" role="status">
        Chargement…
      </p>
    );
  if (query.isError) {
    return (
      <div className="p-4" role="alert">
        <p className="text-red-700">
          {errorMessage(query.error, "Impossible de charger le tableau de bord.")}
        </p>
        <button type="button" onClick={() => query.refetch()} className="mt-2 text-primary underline">
          Réessayer
        </button>
      </div>
    );
  }

  const { materials, demandes } = query.data;
  const countOf = (name) => materials.byState.find((s) => s.stateName === name)?.count ?? 0;
  const active = countOf("actif");
  const down = countOf("endommagé") + countOf("maintenance");

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary mb-6">Tableau de bord</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Matériels"
          value={materials.total}
          hint={`${materials.byType.length} types`}
          icon={HiServerStack}
        />
        <StatCard
          label="En service"
          value={active}
          hint={`${percent(active, materials.total)} du parc`}
          icon={BsPcDisplay}
        />
        <StatCard
          label="En panne ou en maintenance"
          value={down}
          hint={`${percent(down, materials.total)} du parc`}
          icon={FaToolbox}
          tone={down ? "text-red-600" : "text-secondary"}
        />
        <StatCard
          label="Demandes ouvertes"
          value={demandes.open}
          hint={`${demandes.byStatus.en_attente} en attente · ${demandes.byStatus.en_cours} en cours`}
          icon={MdAssignmentLate}
        />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
        <ChartCard
          title="Demandes déposées par mois"
          className="lg:col-span-2"
          rows={demandes.perMonth.map((m) => ({ label: formatMonth(m.month), value: m.count }))}
        />
        <ChartCard
          title="Matériels par état"
          kind="doughnut"
          rows={materials.byState.map((s) => ({
            label: stateOf(s.stateName).label,
            value: s.count,
            color: stateOf(s.stateName).color,
          }))}
        />
        <ChartCard
          title="Matériels par structure"
          horizontal
          className="lg:col-span-2"
          rows={materials.byStructure.map((s) => ({ label: s.structureName, value: s.count }))}
        />
        <ChartCard
          title="Matériels par type"
          rows={materials.byType.map((t) => ({ label: t.type, value: t.count }))}
        />
      </div>
    </div>
  );
};

export default Home;
