const Demande = require("../models/Demande");
const Compte = require("../models/Compte");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

/** Technicians and administrators handle every request; staff see their own. */
const isStaff = (user) => ["admin", "technicien"].includes(user.Type?.TypeName);

const canSee = (user, demande) => isStaff(user) || demande.idCompte === user.userId;

/** The request, or 404 when it does not exist or is someone else's. */
const findVisible = async (user, id, options) => {
  const demande = await Demande.findByPk(id, options);
  // Someone else's request is reported as missing, not as forbidden.
  if (!demande || !canSee(user, demande)) throw new ApiError("Demande not found", 404);
  return demande;
};

exports.getAllDemandes = catchAsync(async (req, res) => {
  const where = isStaff(req.user) ? {} : { idCompte: req.user.userId };
  res.status(200).json(await Demande.findAll({ where }));
});

exports.createDemande = catchAsync(async (req, res) => {
  const { type, desc } = req.body;
  const demande = await Demande.create({
    // The author is the signed-in account, never a value from the body.
    idCompte: req.user.userId,
    type,
    desc,
    date: new Date(),
  });
  res.status(201).json(demande);
});

exports.getDemandeById = catchAsync(async (req, res) => {
  const demande = await findVisible(req.user, req.params.id, {
    include: { model: Compte, attributes: ["username"] },
  });
  res.status(200).json(demande);
});

/** Changes the fields sent, including to an empty value; leaves the others. */
exports.updateDemande = catchAsync(async (req, res) => {
  const demande = await findVisible(req.user, req.params.id);
  for (const field of ["type", "desc", "remarque", "decision"]) {
    if (req.body[field] !== undefined) demande[field] = req.body[field];
  }
  await demande.save();
  res.status(200).json(demande);
});

exports.deleteDemande = catchAsync(async (req, res) => {
  const demande = await findVisible(req.user, req.params.id);
  // Its author withdraws a request; an administrator may remove any.
  if (req.user.Type?.TypeName !== "admin" && demande.idCompte !== req.user.userId) {
    throw new ApiError("Seul l'auteur ou un administrateur peut supprimer cette demande.", 403);
  }
  await demande.destroy();
  res.status(204).send();
});
