import { MATERIAL_TYPES, stateOf } from "../constants/materials";
import { formatDate } from "./dates";
import { fullName } from "./people";

const HEADER = "ETABLISSEMENT PUBLIC DE SANTE DE PROXIMITE DE MAGHNIA";

/**
 * The filters of the inventory in words, for the top of the export:
 * "Type : Imprimante · État : Endommagé". `places` names the structures and
 * services by id.
 */
export const describeFilters = (filters, places = {}) => {
  const parts = [];
  if (filters.q) parts.push(`Recherche : « ${filters.q} »`);
  if (MATERIAL_TYPES.includes(filters.type)) parts.push(`Type : ${filters.type}`);
  if (filters.stateID) {
    const state = ["actif", "endommagé", "maintenance"][Number(filters.stateID) - 1];
    parts.push(`État : ${stateOf(state).label}`);
  }
  if (filters.structureID)
    parts.push(`Structure : ${places.structures?.[filters.structureID] ?? filters.structureID}`);
  if (filters.servID) parts.push(`Service : ${places.services?.[filters.servID] ?? filters.servID}`);
  return parts.length ? parts.join(" · ") : "Tout le parc";
};

/** One line of the table: what an item is, where it stands, who is in charge. */
const rowOf = (material) => {
  const salle = material.Salle;
  const bureau = salle?.Bureau;
  const service = bureau?.Service;
  return [
    material.materialName,
    material.type,
    material.model,
    stateOf(material.State?.stateName).label,
    service?.Structure?.structureName ?? "",
    service?.serviceName ?? "",
    bureau?.bureauName ?? "",
    salle?.salleName ?? "",
    material.Compte ? fullName(material.Compte) : "",
  ];
};

/**
 * Saves the inventory as a landscape A4 PDF: the establishment, the filters,
 * the date and count, then one table row per item, the header repeated on
 * each page and the pages numbered. jsPDF loads on the first click only.
 * @param {object[]} materials the items, as the API lists them
 * @param {string} filtersLabel what the list was filtered on (describeFilters)
 * @param {Date} [now]
 */
export const downloadInventoryPdf = async (materials, filtersLabel, now = new Date()) => {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ orientation: "landscape" });

  doc.setFontSize(9);
  doc.text(HEADER, 14, 10);
  doc.setFontSize(16);
  doc.text("Inventaire du matériel", 14, 20);
  doc.setFontSize(10);
  doc.text(`${filtersLabel} · ${materials.length} matériel(s) · ${formatDate(now)}`, 14, 27);

  autoTable(doc, {
    startY: 32,
    head: [["Nom", "Type", "Modèle", "État", "Structure", "Service", "Bureau", "Salle", "Responsable"]],
    body: materials.map(rowOf),
    styles: { fontSize: 8, cellPadding: 1.5 },
    headStyles: { fillColor: [66, 0, 255] },
    didDrawPage: () => {
      const pageSize = doc.internal.pageSize;
      doc.setFontSize(8);
      doc.text(`Page ${doc.getNumberOfPages()}`, pageSize.getWidth() - 14, pageSize.getHeight() - 8, {
        align: "right",
      });
    },
  });

  doc.save(`inventaire-${now.toISOString().slice(0, 10)}.pdf`);
};
