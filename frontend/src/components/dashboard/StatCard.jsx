/** One figure of the dashboard, with what it counts and an optional hint. */
const StatCard = ({ label, value, hint, icon: Icon, tone = "text-secondary" }) => (
  <div className="bg-white p-5 rounded-lg shadow-md flex items-center justify-between gap-4">
    <div>
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <p className={`text-3xl font-bold ${tone}`}>{value}</p>
      {hint && <p className="text-sm text-gray-500">{hint}</p>}
    </div>
    {Icon && (
      <div className="p-2 border-2 border-current rounded-md text-secondary" aria-hidden="true">
        <Icon className="text-4xl" />
      </div>
    )}
  </div>
);

export default StatCard;
