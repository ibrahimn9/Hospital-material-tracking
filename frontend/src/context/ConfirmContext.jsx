import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const ConfirmContext = createContext(async () => false);

/**
 * Asks before an action that cannot be undone, in a modal dialog: the
 * browser keeps the focus inside it and Escape cancels.
 *   const confirm = useConfirm();
 *   if (await confirm({ title: "Supprimer ?", message: "…" })) …
 */
export const ConfirmProvider = ({ children }) => {
  const dialogRef = useRef(null);
  const resolveRef = useRef(() => {});
  const [request, setRequest] = useState(null);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        resolveRef.current = resolve;
        setRequest(options);
      }),
    [],
  );

  useEffect(() => {
    if (request) dialogRef.current?.showModal();
  }, [request]);

  const answer = (value) => {
    dialogRef.current?.close();
    setRequest(null);
    resolveRef.current(value);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        onCancel={(event) => {
          event.preventDefault();
          answer(false);
        }}
        className="rounded-lg p-0 shadow-xl backdrop:bg-black/40 w-[min(28rem,90vw)]"
      >
        {request && (
          <div className="p-6">
            <h2 id="confirm-title" className="text-lg font-semibold text-gray-900">
              {request.title}
            </h2>
            <p id="confirm-message" className="mt-2 text-sm text-gray-600">
              {request.message}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              {/* showModal() focuses the first button: Annuler, the safe answer. */}
              <button
                type="button"
                onClick={() => answer(false)}
                className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => answer(true)}
                className={`px-4 py-2 rounded-md text-white ${request.danger === false ? "bg-primary" : "bg-red-600 hover:bg-red-700"}`}
              >
                {request.confirmLabel || "Supprimer"}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </ConfirmContext.Provider>
  );
};

export const useConfirm = () => useContext(ConfirmContext);
