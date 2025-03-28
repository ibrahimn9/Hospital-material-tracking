import { errorMessage } from "../utils/notify";

/**
 * What a list shows instead of its rows while it loads, when it failed or
 * when it is empty. Renders its children once there is something to show.
 *   <ListState query={query} empty="Aucune structure.">…rows…</ListState>
 */
const ListState = ({ query, empty, children }) => {
  if (query.isPending) {
    return (
      <div role="status" className="py-10 text-center text-gray-500">
        Chargement…
      </div>
    );
  }
  if (query.isError) {
    return (
      <div role="alert" className="py-10 text-center text-red-700">
        <p>{errorMessage(query.error, "Impossible de charger la liste.")}</p>
        <button
          type="button"
          onClick={() => query.refetch()}
          className="mt-3 px-4 py-2 rounded-md border border-red-300 hover:bg-red-50"
        >
          Réessayer
        </button>
      </div>
    );
  }
  const rows = Array.isArray(query.data) ? query.data : query.data?.data;
  if (!rows || rows.length === 0) {
    return <p className="py-10 text-center text-gray-500">{empty}</p>;
  }
  return children;
};

export default ListState;
