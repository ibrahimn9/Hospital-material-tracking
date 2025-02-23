const Rapport = require("../models/Rapport");
const Compte = require("../models/Compte");
const Demande = require("../models/Demande");
const Personne = require("../models/Personne");
const catchAsync = require("../utils/catchAsync");

/** Technicians and administrators read every report. */
const isStaff = (user) => ["admin", "technicien"].includes(user.Type?.TypeName);

exports.getAllRapports = catchAsync(async (req, res) => {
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
});
