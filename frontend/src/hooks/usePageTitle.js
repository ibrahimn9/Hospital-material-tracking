import { useEffect } from "react";

/** Names the page in the browser tab and for screen readers: "Matériels · MatGuard". */
export const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} · MatGuard` : "MatGuard · Suivi du matériel";
  }, [title]);
};
