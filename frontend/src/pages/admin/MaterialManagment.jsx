import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MaterialFilters, MaterialTable, Pagination } from "../../components";
import { useList, usePage } from "../../hooks/useResource";
import resources from "../../services";
import { fileNameOf, saveFile } from "../../utils/download";
import { describeFilters, downloadInventoryPdf } from "../../utils/inventoryPdf";
import { notify } from "../../utils/notify";
import { usePageTitle } from "../../hooks/usePageTitle";

const FILTERS = ["q", "type", "stateID", "structureID", "servID"];
const PAGE_SIZE = 20;
const exportButton =
  "px-4 py-2 rounded-md border border-primary text-primary hover:bg-primary/5 disabled:opacity-60";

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

  const { data: structures = [] } = useList("structures");
  const { data: services = [] } = useList("services");

  // null, "csv" or "pdf": the export under way. Each takes the filters on
  // screen, every page of them.
  const [exporting, setExporting] = useState(null);
  const run = async (format, work) => {
    setExporting(format);
    try {
      await work();
    } catch (error) {
      notify.error(error, "L'export a échoué.");
    } finally {
      setExporting(null);
    }
  };

  const exportCsv = () =>
    run("csv", async () => {
      const { blob, headers } = await resources.materials.exportCsv(filters);
      saveFile(blob, fileNameOf(headers, "inventaire.csv"));
    });

  const exportPdf = () =>
    run("pdf", async () => {
      const materials = await resources.materials.getEveryPage(filters);
      const places = {
        structures: Object.fromEntries(structures.map((s) => [s.structureID, s.structureName])),
        services: Object.fromEntries(services.map((s) => [s.servID, s.serviceName])),
      };
      await downloadInventoryPdf(materials, describeFilters(filters, places));
    });

  const show = (nextFilters, nextPage = 1) => {
    const entries = Object.entries(nextFilters).filter(([, v]) => v !== undefined && v !== "");
    if (nextPage > 1) entries.push(["page", String(nextPage)]);
    setSearchParams(Object.fromEntries(entries), { replace: true });
  };

  return (
    <div className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <h1 className="text-2xl font-bold text-primary">Gestion des matériels</h1>
        <div className="flex gap-2">
          <button type="button" onClick={exportCsv} disabled={Boolean(exporting)} className={exportButton}>
            {exporting === "csv" ? "Export…" : "Exporter en CSV"}
          </button>
          <button type="button" onClick={exportPdf} disabled={Boolean(exporting)} className={exportButton}>
            {exporting === "pdf" ? "Export…" : "Exporter en PDF"}
          </button>
        </div>
      </div>
      <MaterialFilters value={filters} onChange={(next) => show(next)} />
      <MaterialTable query={query} />
      <Pagination meta={query.data?.meta} onPage={(next) => show(filters, next)} />
    </div>
  );
};

export default MaterialManagment;
