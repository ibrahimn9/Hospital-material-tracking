/** How each status of a repair request reads in the app. */
export const STATUS_LABELS = {
  en_attente: "En attente",
  en_cours: "En cours",
  terminee: "Terminée",
  rejetee: "Rejetée",
};

/** The statuses in the order lists show them: what needs work first. */
export const STATUS_ORDER = ["en_attente", "en_cours", "terminee", "rejetee"];

/** The colours of each status badge. */
export const STATUS_STYLES = {
  en_attente: "bg-yellow-100 text-yellow-900",
  en_cours: "bg-blue-100 text-blue-900",
  terminee: "bg-green-100 text-green-900",
  rejetee: "bg-gray-200 text-gray-800",
};
