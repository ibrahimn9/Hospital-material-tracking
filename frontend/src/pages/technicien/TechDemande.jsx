import React, { useEffect, useState } from "react";
import { UserSideBar, NavBar } from "../../components";
import { useStateContext } from "../../context/StateContext";
import demandeService from "../../services/demande";
import rapportService from "../../services/rapport";
import jsPDF from "jspdf";
import images from "../../constants/images";
import { STATUS_LABELS } from "../../constants/demandes";

const STATUS_ORDER = ["en_attente", "en_cours", "terminee", "rejetee"];

const TechDemande = () => {
  const { setSelectedItem, refetchDemandes, setRefetchDemandes, userData } =
    useStateContext();

  useEffect(() => {
    setSelectedItem(2);
  }, []);

  const [demandes, setDemandes] = useState([]);
  const [rapportContext, setRapportContext] = useState({});

  const fetchAll = async () => {
    const res = await demandeService.getAll();
    // Waiting first, then under way, then the closed ones.
    const sortedDemandes = res.data.sort(
      (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)
    );
    setDemandes(sortedDemandes);
  };

  useEffect(() => {
    fetchAll();
  }, [refetchDemandes]);

  const [rapports, setRapports] = useState([]);

  const fetchRapp = async () => {
    const res = await rapportService.getAll();
    setRapports(res.data);
  };

  useEffect(() => {
    fetchRapp();
  }, []);

  const run = async (action, success) => {
    try {
      await action();
      setRefetchDemandes(!refetchDemandes);
      fetchRapp();
      alert(success);
    } catch (error) {
      alert(error.response?.data?.message || "L'action a échoué.");
    }
  };

  const handleTake = (demande) =>
    run(() => demandeService.take(demande.id), "Demande prise en charge.");

  const handleReject = (demande) => {
    const remarque = window.prompt("Raison du refus :");
    if (remarque) {
      run(() => demandeService.reject(demande.id, remarque), "Demande rejetée.");
    }
  };

  const handleClose = (demande) =>
    run(
      () => demandeService.close(demande.id, rapportContext[demande.id] || ""),
      "Demande clôturée avec son rapport."
    );

  // A request under way is in the hands of its technician or an administrator.
  const canHandle = (demande) =>
    demande.assignedTo === userData?.id || userData?.type === "admin";

  const handleRapportContextChange = (id, context) => {
    setRapportContext((prevState) => ({
      ...prevState,
      [id]: context,
    }));
  };

  const handleGeneratePDF = (technicien, context, date) => {
    const doc = new jsPDF();

    // Set font size for header and title
    doc.setFontSize(10);

    // Add logo at the top center
    const imgWidth = 20; // Logo width in mm
    const imgHeight = 18; // Logo height in mm
    const pageWidth = doc.internal.pageSize.getWidth(); // Get page width for center alignment
    const imgX = (pageWidth - imgWidth) / 2; // Center the image

    // Add header text
    doc.text(
      "ETABLISSEMENT PUBLIC DE SANTE DE PROXIMITE DE MAGHNIA\nSOUS-DIRECTION DU SYSTEME D'INFORMATION HOSPITALIER",
      10,
      10
    );

    doc.addImage(images.epsp, "PNG", imgX, 20, imgWidth, imgHeight);

    // Add the title in the center
    doc.setFontSize(18);

    doc.text("Rapport du technicien de maintenance", pageWidth / 2, 60, {
      align: "center",
    });

    // Add technician and context details
    doc.setFontSize(12);
    doc.text(`Technicien ayant traité: ${technicien}`, 10, 80);
    doc.text(`Contexte du rapport:`, 10, 90);
    doc.setFontSize(10);
    doc.text(context, 10, 100, { maxWidth: 180 }); // Wrap text within a max width

    const pageHeight = doc.internal.pageSize.getHeight(); // Get page height for bottom positioning
    doc.setFontSize(10);
    doc.text(`Date: ${date}`, pageWidth - 40, pageHeight - 10);

    // Save the PDF
    doc.save("rapport.pdf");
  };

  return (
    <div className="relative pb-10 bg-[#f5f5f5] w-full overflow-hidden min-h-screen">
      <UserSideBar />
      <div className="relative sm:ml-[200px] md:ml-[320px]">
        <NavBar />
        <div className="p-4">
          <h1 className="text-2xl font-bold text-primary mb-8">
            Gestion de demandes
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {demandes.map((demande) => {
              const rapport = rapports.find((rapp) => rapp.idDemande === demande.id);
              const auteur = rapport?.Compte?.Personne;
              return (
                <div
                  key={demande.id}
                  className={`shadow-lg rounded-lg p-6 relative flex flex-col justify-between ${
                    demande.status === "terminee" ? "bg-[#ddf8dacc]" : "bg-white"
                  }`}
                >
                  <div>
                    <h2 className="text-lg font-bold text-primary mb-2">
                      Demande ID: {demande.id}
                    </h2>
                    <p className="text-md font-medium text-gray-700 mb-2">
                      Type: {demande.type}
                    </p>
                    <p className="text-md text-gray-600 mb-4">
                      Description: {demande.desc}
                    </p>

                    <div className="mb-4">
                      <span className="block text-gray-700 mb-1">
                        État de la demande:
                      </span>
                      <p className="font-medium">
                        {STATUS_LABELS[demande.status]}
                        {demande.status === "terminee" && auteur
                          ? ` par ${auteur.nom} ${auteur.prenom}`
                          : ""}
                      </p>
                      {demande.status === "rejetee" && (
                        <p className="text-gray-600">Raison : {demande.remarque}</p>
                      )}
                    </div>

                    {demande.status === "terminee" && (
                      <div className="mb-4">
                        <span className="block text-gray-700 mb-1">Rapport:</span>
                        <div className="font-normal">{rapport?.context.slice(0, 30)}</div>
                      </div>
                    )}

                    {demande.status === "en_cours" && canHandle(demande) && (
                      <div className="mb-4">
                        <label
                          htmlFor={`rapport-${demande.id}`}
                          className="block text-gray-700 mb-1"
                        >
                          Rapport d&apos;intervention:
                        </label>
                        <textarea
                          id={`rapport-${demande.id}`}
                          value={rapportContext[demande.id] || ""}
                          onChange={(e) =>
                            handleRapportContextChange(demande.id, e.target.value)
                          }
                          placeholder="Décrire le travail effectué"
                          className="border p-2 rounded-md w-full h-24"
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    {demande.status === "terminee" && rapport && (
                      <button
                        onClick={() =>
                          handleGeneratePDF(
                            auteur ? `${auteur.nom} ${auteur.prenom}` : rapport.Compte?.username,
                            rapport.context,
                            new Date(rapport.date).toLocaleDateString("fr-FR", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })
                          )
                        }
                        className="bg-lightGray text-white p-2 rounded-md w-full"
                      >
                        Imprimer le rapport
                      </button>
                    )}
                    {demande.status === "en_attente" && (
                      <button
                        onClick={() => handleTake(demande)}
                        className="bg-blue-500 text-white p-2 rounded-md w-full"
                      >
                        Prendre en charge
                      </button>
                    )}
                    {demande.status === "en_cours" && canHandle(demande) && (
                      <button
                        onClick={() => handleClose(demande)}
                        className="bg-blue-500 text-white p-2 rounded-md w-full"
                      >
                        Clôturer avec ce rapport
                      </button>
                    )}
                    {(demande.status === "en_attente" ||
                      (demande.status === "en_cours" && canHandle(demande))) && (
                      <button
                        onClick={() => handleReject(demande)}
                        className="border border-red-500 text-red-600 p-2 rounded-md w-full"
                      >
                        Rejeter
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TechDemande;
