import { STATUS_LABELS, STATUS_STYLES } from "../constants/demandes";

/** The status of a repair request as a coloured pill. */
const StatusBadge = ({ status }) => (
  <span
    className={`px-2 py-0.5 rounded-full text-xs whitespace-nowrap ${STATUS_STYLES[status] ?? "bg-gray-100"}`}
  >
    {STATUS_LABELS[status] ?? status}
  </span>
);

export default StatusBadge;
