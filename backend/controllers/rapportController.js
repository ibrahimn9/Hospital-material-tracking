const Rapport = require("../models/Rapport");
const Compte = require("../models/Compte");
const Demande = require("../models/Demande");
const Personne = require("../models/Personne");

exports.createRapport = async (req, res, next) => {
  const { idDemande, context } = req.body;
  // The report is signed by the technician who writes it.
  const idCompte = req.user.userId;

  try {
    // Check if a rapport already exists for the given idDemande
    let existingRapport = await Rapport.findOne({ where: { idDemande } });

    if (existingRapport) {
      // Update the existing rapport
      existingRapport.context = context;
      existingRapport.idCompte = idCompte;
      existingRapport.date = new Date();

      await existingRapport.save();

      res.status(200).json({
        message: "Rapport updated successfully",
        rapport: existingRapport,
      });
    } else {
      // Create a new rapport
      const newRapport = await Rapport.create({
        idDemande,
        idCompte,
        context,
        date: new Date(),
      });

      res.status(201).json({
        message: "Rapport created successfully",
        rapport: newRapport,
      });
    }
  } catch (error) {
    next(error);
  }
};

/** Technicians and administrators read every report. */
const isStaff = (user) => ["admin", "technicien"].includes(user.Type?.TypeName);

exports.getAllRapports = async (req, res, next) => {
  try {
    const rapports = await Rapport.findAll({
      include: [
        {
          model: Compte,
          attributes: ["username"],
          include: [
            {
              model: Personne, // Assuming Compte is related to Personne
              attributes: ["nom", "prenom"], // Include nom and prenom from Personne
            },
          ],
        },
        {
          model: Demande,
          attributes: ["type", "desc"],
          // Staff only read the reports on their own requests.
          ...(isStaff(req.user) ? {} : { where: { idCompte: req.user.userId }, required: true }),
        },
      ],
    });
    res.status(200).json(rapports);
  } catch (error) {
    next(error);
  }
};
