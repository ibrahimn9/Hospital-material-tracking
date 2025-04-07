import { useEffect, useState } from "react";
import { MATERIAL_TYPES, STATES } from "../constants/materials";
import { useDebounced } from "../hooks/useDebounced";
import { useList } from "../hooks/useResource";

const control =
  "w-full px-3 py-2 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary/40";

const Select = ({ id, label, value, onChange, options, all }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
      {label}
    </label>
    <select
      id={id}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value || undefined)}
      className={control}
    >
      <option value="">{all}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

/**
 * Search and filters of the inventory. `value` holds the query string of the
 * API (q, type, stateID, structureID, servID); each change goes to onChange.
 */
const MaterialFilters = ({ value, onChange }) => {
  const [text, setText] = useState(value.q ?? "");
  const q = useDebounced(text.trim());
  const { data: structures = [] } = useList("structures");
  const { data: services = [] } = useList("services");

  useEffect(() => {
    if (q !== (value.q ?? "")) onChange({ ...value, q: q || undefined });
    // Only a settled search should change the filters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const set = (key) => (next) => onChange({ ...value, [key]: next });

  return (
    <form
      role="search"
      onSubmit={(e) => e.preventDefault()}
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 bg-white rounded-lg shadow-md p-4 mb-4"
    >
      <div>
        <label htmlFor="filter-q" className="block text-sm font-medium text-gray-700 mb-1">
          Rechercher
        </label>
        <input
          id="filter-q"
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Nom, modèle, description"
          className={control}
        />
      </div>
      <Select
        id="filter-type"
        label="Type"
        all="Tous les types"
        value={value.type}
        onChange={set("type")}
        options={MATERIAL_TYPES.map((type) => ({ value: type, label: type }))}
      />
      <Select
        id="filter-state"
        label="État"
        all="Tous les états"
        value={value.stateID}
        onChange={set("stateID")}
        options={STATES.map((state) => ({ value: String(state.id), label: state.label }))}
      />
      <Select
        id="filter-structure"
        label="Structure"
        all="Toutes les structures"
        value={value.structureID}
        // A service belongs to one structure: changing the structure drops it.
        onChange={(structureID) => onChange({ ...value, structureID, servID: undefined })}
        options={structures.map((s) => ({ value: String(s.structureID), label: s.structureName }))}
      />
      <Select
        id="filter-service"
        label="Service"
        all="Tous les services"
        value={value.servID}
        onChange={set("servID")}
        options={services
          .filter((s) => !value.structureID || String(s.structureID) === value.structureID)
          .map((s) => ({ value: String(s.servID), label: s.serviceName }))}
      />
    </form>
  );
};

export default MaterialFilters;
