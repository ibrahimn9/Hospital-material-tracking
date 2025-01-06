const Service = require("../models/Service");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

const findOr404 = async (id) => {
  const record = await Service.findByPk(id);
  if (!record) throw new ApiError("Service non trouvé", 404);
  return record;
};

exports.createService = catchAsync(async (req, res) => {
  const { serviceName, structureID } = req.body;
  const record = await Service.create({ serviceName, structureID });
  res.status(201).json(record);
});

exports.getAllServices = catchAsync(async (req, res) => {
  res.status(200).json(await Service.findAll());
});

exports.getServiceById = catchAsync(async (req, res) => {
  res.status(200).json(await findOr404(req.params.id));
});

exports.updateService = catchAsync(async (req, res) => {
  const record = await findOr404(req.params.id);
  const { serviceName, structureID } = req.body;
  if (serviceName !== undefined) record.serviceName = serviceName;
  if (structureID !== undefined) record.structureID = structureID;
  await record.save();
  res.status(200).json(record);
});

exports.deleteService = catchAsync(async (req, res) => {
  const record = await findOr404(req.params.id);
  await record.destroy();
  res.status(200).json({ message: "Service supprimé avec succès" });
});
