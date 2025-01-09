const Material = require("../models/Material");
const State = require("../models/State");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

// The columns a request may set: never the id or the timestamps.
const FIELDS = ["type", "materialName", "model", "desc", "salleID", "stateID", "respID"];

const pick = (body) =>
  Object.fromEntries(FIELDS.filter((field) => body[field] !== undefined).map((field) => [field, body[field]]));

const findOr404 = async (id) => {
  const material = await Material.findByPk(id);
  if (!material) throw new ApiError("Matériel non trouvé", 404);
  return material;
};

exports.createMaterial = catchAsync(async (req, res) => {
  res.status(201).json(await Material.create(pick(req.body)));
});

exports.getAllMaterials = catchAsync(async (req, res) => {
  const materials = await Material.findAll({
    include: [{ model: State, attributes: ["stateName"] }],
  });
  res.status(200).json(materials);
});

exports.getMaterialById = catchAsync(async (req, res) => {
  res.status(200).json(await findOr404(req.params.id));
});

exports.updateMaterial = catchAsync(async (req, res) => {
  const material = await findOr404(req.params.id);
  await material.update(pick(req.body));
  res.status(200).json(material);
});

exports.deleteMaterial = catchAsync(async (req, res) => {
  const material = await findOr404(req.params.id);
  await material.destroy();
  res.status(200).json({ message: "Material deleted successfully" });
});
