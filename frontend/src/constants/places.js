/**
 * The four levels of the facility, from the top: how each one is named in
 * the API and in the app, and the level it belongs to.
 */
export const PLACES = {
  structures: {
    a: "une structure",
    added: "Structure ajoutée.",
    saved: "Structure mise à jour.",
    none: "Aucune structure pour le moment.",
    title: "Structures",
    one: "structure",
    the: "la structure",
    idKey: "structureID",
    nameKey: "structureName",
    parent: null,
  },
  services: {
    a: "un service",
    added: "Service ajouté.",
    saved: "Service mis à jour.",
    none: "Aucun service pour le moment.",
    title: "Services",
    one: "service",
    the: "le service",
    idKey: "servID",
    nameKey: "serviceName",
    parent: { resource: "structures", key: "structureID", label: "Structure" },
  },
  bureaux: {
    a: "un bureau",
    added: "Bureau ajouté.",
    saved: "Bureau mis à jour.",
    none: "Aucun bureau pour le moment.",
    title: "Bureaux",
    one: "bureau",
    the: "le bureau",
    idKey: "bureauID",
    nameKey: "bureauName",
    parent: { resource: "services", key: "servID", label: "Service" },
  },
  salles: {
    a: "une salle",
    added: "Salle ajoutée.",
    saved: "Salle mise à jour.",
    none: "Aucune salle pour le moment.",
    title: "Salles",
    one: "salle",
    the: "la salle",
    idKey: "salleID",
    nameKey: "salleName",
    parent: { resource: "bureaux", key: "bureauID", label: "Bureau" },
  },
};
