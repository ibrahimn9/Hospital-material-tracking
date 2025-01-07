const Bureau = require("../models/Bureau");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

const findOr404 = async (id) => {
  const record = await Bureau.findByPk(id);
  if (!record) throw new ApiError("Bureau non trouvé", 404);
  return record;
};

exports.createBureau = catchAsync(async (req, res) => {
  const { bureauName, servID } = req.body;
  const record = await Bureau.create({ bureauName, servID });
  res.status(201).json(record);
});

exports.getAllBureaux = catchAsync(async (req, res) => {
  res.status(200).json(await Bureau.findAll());
});

exports.getBureauById = catchAsync(async (req, res) => {
  res.status(200).json(await findOr404(req.params.id));
});

exports.updateBureau = catchAsync(async (req, res) => {
  const record = await findOr404(req.params.id);
  const { bureauName, servID } = req.body;
  if (bureauName !== undefined) record.bureauName = bureauName;
  if (servID !== undefined) record.servID = servID;
  await record.save();
  res.status(200).json(record);
});

exports.deleteBureau = catchAsync(async (req, res) => {
  const record = await findOr404(req.params.id);
  await record.destroy();
  res.status(200).json({ message: "Bureau supprimé avec succès" });
});
