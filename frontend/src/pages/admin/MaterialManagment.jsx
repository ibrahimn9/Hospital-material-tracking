import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MaterialFilters, MaterialTable, Pagination } from "../../components";
import { usePage } from "../../hooks/useResource";
import resources from "../../services";
import { fileNameOf, saveFile } from "../../utils/download";
import { notify } from "../../utils/notify";
import { usePageTitle } from "../../hooks/usePageTitle";

const FILTERS = ["q", "type", "stateID", "structureID", "servID"];
const PAGE_SIZE = 20;

const MaterialManagment = () => {
  usePageTitle("Matériels");
  // The filters and the page live in the URL: a reload or a shared link
  // shows the same list.
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = Object.fromEntries(
    FILTERS.filter((k) => searchParams.get(k)).map((k) => [k, searchParams.get(k)]),
  );
  const page = Number(searchParams.get("page")) || 1;
  const query = usePage("materials", { ...filters, page, pageSize: PAGE_SIZE });

  const [exporting, setExporting] = useState(false);
  // The export takes the filters on screen, every page of them.
  const exportCsv = async () => {
    setExporting(true);
    try {
      const { blob, headers } = await resources.materials.exportCsv(filters);
      saveFile(blob, fileNameOf(headers, "inventaire.csv"));
    } catch (error) {
      notify.error(error, "L'export a échoué.");
    } finally {
      setExporting(false);
    }
  };

  const show = (nextFilters, nextPage = 1) => {
    const entries = Object.entries(nextFilters).filter(([, v]) => v !== undefined && v !== "");
    if (nextPage > 1) entries.push(["page", String(nextPage)]);
    setSearchParams(Object.fromEntries(entries), { replace: true });
  };

  return (
    <div className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <h1 className="text-2xl font-bold text-primary">Gestion des matériels</h1>
        <button
          type="button"
          onClick={exportCsv}
          disabled={exporting}
          className="px-4 py-2 rounded-md border border-primary text-primary hover:bg-primary/5 disabled:opacity-60"
        >
          {exporting ? "Export…" : "Exporter en CSV"}
        </button>
      </div>
      <MaterialFilters value={filters} onChange={(next) => show(next)} />
      <MaterialTable query={query} />
      <Pagination meta={query.data?.meta} onPage={(next) => show(filters, next)} />
    </div>
  );
};

export default MaterialManagment;
