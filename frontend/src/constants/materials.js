import images from "./images";

/** The kinds of equipment, as the API accepts them. */
export const MATERIAL_TYPES = ["Ordinateur", "Imprimante", "Autre"];

/**
 * The states of the equipment, by the ids the API seeds them under, with the
 * colour of their badge.
 */
export const STATES = [
  { id: 1, name: "actif", label: "Actif", color: "#2E86FB" },
  { id: 2, name: "endommagé", label: "Endommagé", color: "#FF6F6F" },
  { id: 3, name: "maintenance", label: "En maintenance", color: "#FFD700" },
];

/** The state of the given name; an unknown one gets a grey badge. */
export const stateOf = (name) =>
  STATES.find((state) => state.name === name) ?? { name, label: name ?? "—", color: "#9CA3AF" };

const PICTURES = { Ordinateur: images.laptop, Imprimante: images.printer };

/** The picture of a kind of equipment. */
export const pictureOf = (type) => PICTURES[type] ?? images.server;
