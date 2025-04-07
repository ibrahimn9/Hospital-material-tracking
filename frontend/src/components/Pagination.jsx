const button = "px-3 py-1 rounded-md border border-gray-300 hover:bg-gray-50 disabled:opacity-40";

/**
 * Previous and next for a paged list, with where the reader stands.
 * @param {{ meta?: { page: number, pages: number, total: number }, onPage: (page: number) => void }} props
 */
const Pagination = ({ meta, onPage }) => {
  if (!meta || meta.total === 0) return null;
  const { page, pages, total } = meta;
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 py-3">
      <p className="text-sm text-gray-600" aria-live="polite">
        Page {page} sur {Math.max(pages, 1)} · {total} résultat{total > 1 ? "s" : ""}
      </p>
      <div className="flex gap-2">
        <button type="button" className={button} disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Précédente
        </button>
        <button type="button" className={button} disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Suivante
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
