import { useRef, useState } from "react";
import PlaceTable from "../../components/PlaceTable";
import { PLACES } from "../../constants/places";
import { usePageTitle } from "../../hooks/usePageTitle";

const KINDS = Object.keys(PLACES);

/** The facility, one level per tab: structures, services, bureaux, salles. */
const Structure = () => {
  usePageTitle("Salles et structures");
  const [kind, setKind] = useState("structures");
  const tabs = useRef({});

  // The tabs pattern: one tab stop, arrows and Home/End move between tabs.
  const onKeyDown = (event) => {
    const index = KINDS.indexOf(kind);
    const next = {
      ArrowRight: (index + 1) % KINDS.length,
      ArrowLeft: (index - 1 + KINDS.length) % KINDS.length,
      Home: 0,
      End: KINDS.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setKind(KINDS[next]);
    tabs.current[KINDS[next]]?.focus();
  };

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
            ref={(element) => (tabs.current[key] = element)}
            tabIndex={kind === key ? 0 : -1}
            aria-selected={kind === key}
            aria-controls="places-panel"
            onClick={() => setKind(key)}
            onKeyDown={onKeyDown}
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
