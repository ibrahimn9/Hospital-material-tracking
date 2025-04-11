const day = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
const dayTime = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });

/** A date as the app shows it: 05/04/2025; a dash when there is none. */
export const formatDate = (value) => (value ? day.format(new Date(value)) : "—");

/** A date and its time: 05/04/2025 14:30. */
export const formatDateTime = (value) => (value ? dayTime.format(new Date(value)) : "—");
