const Salle = require("../models/Salle");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

const findOr404 = async (id) => {
  const record = await Salle.findByPk(id);
  if (!record) throw new ApiError("Salle non trouvée", 404);
  return record;
};

exports.createSalle = catchAsync(async (req, res) => {
  const { salleName, bureauID } = req.body;
  const record = await Salle.create({ salleName, bureauID });
  res.status(201).json(record);
});

exports.getAllSalles = catchAsync(async (req, res) => {
  res.status(200).json(await Salle.findAll());
});

exports.getSalleById = catchAsync(async (req, res) => {
  res.status(200).json(await findOr404(req.params.id));
});

exports.updateSalle = catchAsync(async (req, res) => {
  const record = await findOr404(req.params.id);
  const { salleName, bureauID } = req.body;
  if (salleName !== undefined) record.salleName = salleName;
  if (bureauID !== undefined) record.bureauID = bureauID;
  await record.save();
  res.status(200).json(record);
});

exports.deleteSalle = catchAsync(async (req, res) => {
  const record = await findOr404(req.params.id);
  await record.destroy();
  res.status(200).json({ message: "Salle supprimée avec succès" });
});
