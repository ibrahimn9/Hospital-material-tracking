import { useSearchParams } from "react-router-dom";
import { MaterialFilters, MaterialTable, Pagination } from "../../components";
import { usePage } from "../../hooks/useResource";

const FILTERS = ["q", "type", "stateID", "structureID", "servID"];
const PAGE_SIZE = 20;

const MaterialManagment = () => {
  // The filters and the page live in the URL: a reload or a shared link
  // shows the same list.
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = Object.fromEntries(
    FILTERS.filter((k) => searchParams.get(k)).map((k) => [k, searchParams.get(k)]),
  );
  const page = Number(searchParams.get("page")) || 1;
  const query = usePage("materials", { ...filters, page, pageSize: PAGE_SIZE });

  const show = (nextFilters, nextPage = 1) => {
    const entries = Object.entries(nextFilters).filter(([, v]) => v !== undefined && v !== "");
    if (nextPage > 1) entries.push(["page", String(nextPage)]);
    setSearchParams(Object.fromEntries(entries), { replace: true });
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary mb-8">Gestion des matériels</h1>
      <MaterialFilters value={filters} onChange={(next) => show(next)} />
      <MaterialTable query={query} />
      <Pagination meta={query.data?.meta} onPage={(next) => show(filters, next)} />
    </div>
  );
};

export default MaterialManagment;
