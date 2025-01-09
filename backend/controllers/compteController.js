const sequelize = require("../config/database");
const { Compte, Personne, Type } = require("../models");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

const DETAILS = [
  { model: Personne, attributes: ["nom", "prenom", "date_naissance"] },
  { model: Type, attributes: ["TypeName"] },
];

const typeIdOf = async (typeName, transaction) => {
  const type = await Type.findOne({ where: { TypeName: typeName }, transaction });
  if (!type) throw new ApiError(`Type de compte inconnu : ${typeName}`, 400);
  return type.typeID;
};

const findOr404 = async (id, options = {}) => {
  const compte = await Compte.findByPk(id, options);
  if (!compte) throw new ApiError("Compte non trouvé", 404);
  return compte;
};

/** Creates an account with its person, both or neither. */
exports.createCompte = catchAsync(async (req, res) => {
  const { username, password, typeName, nom, prenom, date_naissance } = req.body;
  const compte = await sequelize.transaction(async (transaction) => {
    const typeID = await typeIdOf(typeName, transaction);
    const personne = await Personne.create({ nom, prenom, date_naissance }, { transaction });
    return Compte.create({ username, password, typeID, persID: personne.persID }, { transaction });
  });
  res.status(201).json(await findOr404(compte.userId, { include: DETAILS }));
});

exports.getAllComptes = catchAsync(async (req, res) => {
  res.status(200).json(await Compte.findAll({ include: DETAILS, order: [["username", "ASC"]] }));
});

exports.getCompteById = catchAsync(async (req, res) => {
  res.status(200).json(await findOr404(req.params.id, { include: DETAILS }));
});

/** Changes only the fields sent: the password is kept unless a new one is given. */
exports.updateCompte = catchAsync(async (req, res) => {
  const { username, password, typeName, nom, prenom, date_naissance } = req.body;
  await sequelize.transaction(async (transaction) => {
    const compte = await findOr404(req.params.id, { transaction });
    if (username !== undefined) compte.username = username;
    if (password) compte.password = password;
    if (typeName !== undefined) compte.typeID = await typeIdOf(typeName, transaction);

    const person = { nom, prenom, date_naissance };
    const changes = Object.fromEntries(Object.entries(person).filter(([, value]) => value !== undefined));
    if (Object.keys(changes).length > 0) {
      const personne = compte.persID ? await Personne.findByPk(compte.persID, { transaction }) : null;
      if (personne) await personne.update(changes, { transaction });
      else compte.persID = (await Personne.create({ ...person, ...changes }, { transaction })).persID;
    }
    await compte.save({ transaction });
  });
  res.status(200).json(await findOr404(req.params.id, { include: DETAILS }));
});

exports.deleteCompte = catchAsync(async (req, res) => {
  const compte = await findOr404(req.params.id);
  if (compte.userId === req.user.userId) {
    throw new ApiError("Vous ne pouvez pas supprimer votre propre compte.", 400);
  }
  await sequelize.transaction(async (transaction) => {
    await compte.destroy({ transaction });
    if (compte.persID) await Personne.destroy({ where: { persID: compte.persID }, transaction });
  });
  res.status(200).json({ message: "Compte supprimé avec succès" });
});
