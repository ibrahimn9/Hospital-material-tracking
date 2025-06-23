const sequelize = require("../config/database");
const { Demande, Compte, Personne, Type, Rapport, Material } = require("../models");
const { transition } = require("../utils/requestWorkflow");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

/** Technicians and administrators handle every request; staff see their own. */
const isStaff = (user) => ["admin", "technicien"].includes(user.Type?.TypeName);

const canSee = (user, demande) => isStaff(user) || demande.idCompte === user.userId;

/** The request, or 404 when it does not exist or is someone else's. */
const findVisible = async (user, id, options) => {
  const demande = await Demande.findByPk(id, options);
  // Someone else's request is reported as missing, not as forbidden.
  if (!demande || !canSee(user, demande)) throw new ApiError("Demande non trouvée", 404);
  return demande;
};

/** An account as a request shows it: its id, username and name. */
const person = (options = {}) => ({
  model: Compte,
  attributes: ["userId", "username"],
  include: [{ model: Personne, attributes: ["nom", "prenom"] }],
  ...options,
});

/**
 * What a list or a detail shows with each request: who filed it, the
 * equipment, the technician and, once closed, the report and its author.
 */
const DETAILS = [
  person(),
  { model: Material, attributes: ["materialID", "materialName", "model", "type"] },
  person({ as: "technicien" }),
  { model: Rapport, attributes: ["id", "context", "date"], include: [person()] },
];

exports.getAllDemandes = catchAsync(async (req, res) => {
  const where = isStaff(req.user) ? {} : { idCompte: req.user.userId };
  res.status(200).json(await Demande.findAll({ where, include: DETAILS, order: [["id", "DESC"]] }));
});

exports.createDemande = catchAsync(async (req, res) => {
  const { type, desc, materialID } = req.body;
  const demande = await Demande.create({
    // The author is the signed-in account, never a value from the body.
    idCompte: req.user.userId,
    type,
    desc,
    materialID,
    date: new Date(),
  });
  res.status(201).json(demande);
});

exports.getDemandeById = catchAsync(async (req, res) => {
  const demande = await findVisible(req.user, req.params.id, {
    include: DETAILS,
  });
  res.status(200).json(demande);
});

/**
 * Changes the fields sent, including to an empty value; leaves the others.
 * The status moves only through the workflow actions.
 */
exports.updateDemande = catchAsync(async (req, res) => {
  const demande = await findVisible(req.user, req.params.id);
  for (const field of ["type", "desc", "remarque"]) {
    if (req.body[field] !== undefined) demande[field] = req.body[field];
  }
  await demande.save();
  res.status(200).json(demande);
});

exports.deleteDemande = catchAsync(async (req, res) => {
  const demande = await findVisible(req.user, req.params.id);
  // Its author withdraws a request while it waits; an administrator may remove any.
  if (req.user.Type?.TypeName !== "admin") {
    if (demande.idCompte !== req.user.userId) {
      throw new ApiError("Seul l'auteur ou un administrateur peut supprimer cette demande.", 403);
    }
    if (demande.status !== "en_attente") {
      throw new ApiError("Une demande prise en charge ne peut plus être retirée.", 409);
    }
  }
  await demande.destroy();
  res.status(204).send();
});

/**
 * Runs an action on a request inside a transaction that locks its row, so
 * two technicians acting at once cannot both move it.
 */
const act = (id, action, apply) =>
  sequelize.transaction(async (transaction) => {
    const demande = await Demande.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!demande) throw new ApiError("Demande non trouvée", 404);
    demande.status = transition(demande.status, action);
    await apply(demande, transaction);
    await demande.save({ transaction });
    return demande;
  });

/** The technician account with this id, or a 400. */
const technicianOf = async (userId, transaction) => {
  const compte = await Compte.findByPk(userId, { include: Type, transaction });
  if (!compte || compte.Type?.TypeName !== "technicien") {
    throw new ApiError("Le compte assigné doit être un technicien.", 400);
  }
  return compte;
};

/**
 * A technician takes a waiting request; an administrator may hand it to a
 * technician by sending their id.
 */
exports.takeDemande = catchAsync(async (req, res) => {
  const isAdmin = req.user.Type?.TypeName === "admin";
  const demande = await act(req.params.id, "take", async (request, transaction) => {
    request.assignedTo =
      isAdmin && req.body.technicianId
        ? (await technicianOf(req.body.technicianId, transaction)).userId
        : req.user.userId;
    request.takenAt = new Date();
  });
  res.status(200).json(demande);
});

/** Once taken, a request is in the hands of its technician or an administrator. */
const assertHandler = (user, demande) => {
  if (demande.assignedTo && demande.assignedTo !== user.userId && user.Type?.TypeName !== "admin") {
    throw new ApiError("Cette demande est confiée à un autre technicien.", 403);
  }
};

/** Refuses a request that is waiting or under way, saying why in the remark. */
exports.rejectDemande = catchAsync(async (req, res) => {
  const demande = await act(req.params.id, "reject", async (request) => {
    assertHandler(req.user, request);
    request.remarque = req.body.remarque;
    request.closedAt = new Date();
  });
  res.status(200).json(demande);
});

/**
 * Closes a request under way with the report of the work done, written by
 * its technician (or an administrator) in the same transaction.
 */
exports.closeDemande = catchAsync(async (req, res) => {
  let rapport;
  const demande = await act(req.params.id, "close", async (request, transaction) => {
    assertHandler(req.user, request);
    const now = new Date();
    request.closedAt = now;
    rapport = await Rapport.create(
      { idDemande: request.id, idCompte: req.user.userId, context: req.body.context, date: now },
      { transaction },
    );
  });
  res.status(200).json({ ...demande.toJSON(), rapport });
});
