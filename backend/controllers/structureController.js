const Structure = require("../models/Structure");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

const findOr404 = async (id) => {
  const record = await Structure.findByPk(id);
  if (!record) throw new ApiError("Structure non trouvée", 404);
  return record;
};

exports.createStructure = catchAsync(async (req, res) => {
  const { structureName } = req.body;
  const record = await Structure.create({ structureName });
  res.status(201).json(record);
});

exports.getAllStructures = catchAsync(async (req, res) => {
  res.status(200).json(await Structure.findAll());
});

exports.getStructureById = catchAsync(async (req, res) => {
  res.status(200).json(await findOr404(req.params.id));
});

exports.updateStructure = catchAsync(async (req, res) => {
  const record = await findOr404(req.params.id);
  const { structureName } = req.body;
  if (structureName !== undefined) record.structureName = structureName;
  await record.save();
  res.status(200).json(record);
});

exports.deleteStructure = catchAsync(async (req, res) => {
  const record = await findOr404(req.params.id);
  await record.destroy();
  res.status(200).json({ message: "Structure supprimée avec succès" });
});
