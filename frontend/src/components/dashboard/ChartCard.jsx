import { ArcElement, BarElement, CategoryScale, Chart, Legend, LinearScale, Tooltip } from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";

// Only the parts of Chart.js the dashboard draws: bars and a doughnut.
Chart.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);
Chart.defaults.font.family = "Poppins, sans-serif";

/**
 * A titled chart. The canvas is hidden from screen readers, which get the
 * same figures as a table.
 * @param {{ title: string, rows: { label: string, value: number, color?: string }[], kind?: "bar" | "doughnut", horizontal?: boolean, className?: string }} props
 */
const ChartCard = ({ title, rows, kind = "bar", horizontal = false, className = "" }) => {
  const data = {
    labels: rows.map((row) => row.label),
    datasets: [
      {
        label: title,
        data: rows.map((row) => row.value),
        backgroundColor: rows.map((row) => row.color ?? "#6833ff"),
        borderWidth: 0,
        maxBarThickness: 36,
      },
    ],
  };
  const scales = {
    x: { grid: { display: false }, ticks: { precision: 0 }, beginAtZero: true },
    y: { grid: { display: false }, ticks: { precision: 0 }, beginAtZero: true },
  };
  const options = {
    maintainAspectRatio: false,
    indexAxis: horizontal ? "y" : "x",
    plugins: { legend: { display: kind === "doughnut", position: "bottom" } },
    ...(kind === "bar" ? { scales } : { cutout: "65%" }),
  };
  const Drawing = kind === "doughnut" ? Doughnut : Bar;

  return (
    <figure className={`bg-white rounded-lg shadow-md p-4 ${className}`}>
      <figcaption className="font-semibold text-darkGray mb-3">{title}</figcaption>
      <div className="h-64" aria-hidden="true">
        <Drawing data={data} options={options} />
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};

export default ChartCard;
