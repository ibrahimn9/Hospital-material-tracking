import { useState } from "react";
import PlaceTable from "../../components/PlaceTable";
import { PLACES } from "../../constants/places";
import { usePageTitle } from "../../hooks/usePageTitle";

/** The facility, one level per tab: structures, services, bureaux, salles. */
const Structure = () => {
  usePageTitle("Salles et structures");
  const [kind, setKind] = useState("structures");

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-primary mb-6">Salles et structures</h1>
      <div role="tablist" aria-label="Niveau" className="flex gap-6 border-b-2 border-gray-300 mb-4">
        {Object.entries(PLACES).map(([key, place]) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`tab-${key}`}
            aria-selected={kind === key}
            aria-controls="places-panel"
            onClick={() => setKind(key)}
            className={`pb-2 font-medium ${kind === key ? "border-b-[3px] border-primary text-primary" : "text-gray-600"}`}
          >
            {place.title}
          </button>
        ))}
      </div>
      <div id="places-panel" role="tabpanel" aria-labelledby={`tab-${kind}`}>
        <PlaceTable key={kind} kind={kind} />
      </div>
    </div>
  );
};

export default Structure;
