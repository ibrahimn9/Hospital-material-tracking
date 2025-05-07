const day = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
const dayTime = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });

// "2025-04-05" alone is read as midnight UTC, the day before west of
// Greenwich: a date without a time is read as local instead.
const toDate = (value) => {
  const dateOnly = typeof value === "string" && /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return dateOnly ? new Date(+dateOnly[1], +dateOnly[2] - 1, +dateOnly[3]) : new Date(value);
};

/** A date as the app shows it: 05/04/2025; a dash when there is none. */
export const formatDate = (value) => (value ? day.format(toDate(value)) : "—");

/** A date and its time: 05/04/2025 14:30. */
export const formatDateTime = (value) => (value ? dayTime.format(new Date(value)) : "—");

const monthYear = new Intl.DateTimeFormat("fr-FR", { month: "short", year: "numeric" });

/** A month of the API ("2025-04") as the charts label it: avr. 2025. */
export const formatMonth = (month) => {
  const [year, index] = month.split("-").map(Number);
  return monthYear.format(new Date(year, index - 1, 1));
};
