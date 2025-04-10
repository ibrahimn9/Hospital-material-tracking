/**
 * Where a piece of equipment stands, from the API's nested includes:
 * { room: "Salle 3", path: "Polyclinique › Pédiatrie › Accueil" }.
 */
export const locationOf = (material) => {
  const salle = material?.Salle;
  const bureau = salle?.Bureau;
  const service = bureau?.Service;
  const path = [service?.Structure?.structureName, service?.serviceName, bureau?.bureauName].filter(Boolean);
  return { room: salle?.salleName ?? "—", path: path.join(" › ") };
};
