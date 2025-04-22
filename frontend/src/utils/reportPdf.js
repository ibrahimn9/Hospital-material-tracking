import images from "../constants/images";
import { formatDate } from "./dates";
import { fullName } from "./people";

const HEADER =
  "ETABLISSEMENT PUBLIC DE SANTE DE PROXIMITE DE MAGHNIA\nSOUS-DIRECTION DU SYSTEME D'INFORMATION HOSPITALIER";

/**
 * Saves the report of a closed request as a PDF: the header of the
 * establishment, the technician, the equipment and the work done. jsPDF is
 * loaded on the first click only, out of the main bundle.
 * @param {object} demande a request from the API, with its Rapport
 */
export const downloadReportPdf = async (demande) => {
  const { jsPDF } = await import("jspdf");
  const rapport = demande.Rapport;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setFontSize(10);
  doc.text(HEADER, 10, 10);
  doc.addImage(images.epsp, "PNG", (pageWidth - 20) / 2, 20, 20, 18);

  doc.setFontSize(18);
  doc.text("Rapport du technicien de maintenance", pageWidth / 2, 60, { align: "center" });

  doc.setFontSize(12);
  doc.text(`Demande n° ${demande.id} · ${demande.type}`, 10, 75);
  if (demande.Material)
    doc.text(`Matériel : ${demande.Material.materialName} (${demande.Material.model})`, 10, 83);
  doc.text(`Technicien ayant traité : ${fullName(rapport.Compte ?? demande.technicien)}`, 10, 91);
  doc.text("Travail effectué :", 10, 103);
  doc.setFontSize(10);
  doc.text(rapport.context, 10, 111, { maxWidth: 190 });

  doc.text(`Date : ${formatDate(rapport.date)}`, pageWidth - 40, pageHeight - 10);
  doc.save(`rapport-demande-${demande.id}.pdf`);
};
