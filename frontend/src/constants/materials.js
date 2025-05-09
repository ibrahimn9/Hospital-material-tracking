import images from "./images";

/** The kinds of equipment, as the API accepts them. */
export const MATERIAL_TYPES = ["Ordinateur", "Imprimante", "Autre"];

/**
 * The states of the equipment, by the ids the API seeds them under: the
 * colour of their dot and chart slice, and the classes of their badge (dark
 * text on a light tint, readable at any size).
 */
export const STATES = [
  { id: 1, name: "actif", label: "Actif", color: "#2E86FB", badge: "bg-blue-100 text-blue-900" },
  { id: 2, name: "endommagé", label: "Endommagé", color: "#FF6F6F", badge: "bg-red-100 text-red-900" },
  {
    id: 3,
    name: "maintenance",
    label: "En maintenance",
    color: "#FFD700",
    badge: "bg-yellow-100 text-yellow-900",
  },
];

/** The state of the given name; an unknown one gets a grey badge. */
export const stateOf = (name) =>
  STATES.find((state) => state.name === name) ?? {
    name,
    label: name ?? "—",
    color: "#9CA3AF",
    badge: "bg-gray-100 text-gray-800",
  };

const PICTURES = { Ordinateur: images.laptop, Imprimante: images.printer };

/** The picture of a kind of equipment. */
export const pictureOf = (type) => PICTURES[type] ?? images.server;
