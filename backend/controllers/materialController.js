const { Op } = require("sequelize");
const {
  Material,
  State,
  Salle,
  Bureau,
  Service,
  Structure,
  Compte,
  Personne,
  Demande,
  Rapport,
} = require("../models");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");
const { toCsv } = require("../utils/csv");

// The columns a request may set: never the id or the timestamps.
const FIELDS = ["type", "materialName", "model", "desc", "salleID", "stateID", "respID"];

const pick = (body) =>
  Object.fromEntries(
    FIELDS.filter((field) => body[field] !== undefined).map((field) => [field, body[field]]),
  );

/**
 * What a list or a detail shows with each item: its state, where it stands
 * (room → office → service → structure) and who is in charge of it.
 */
/** @type {import("sequelize").Includeable[]} */
const DETAILS = [
  { model: State, attributes: ["stateName"] },
  {
    model: Salle,
    attributes: ["salleID", "salleName"],
    include: [
      {
        model: Bureau,
        attributes: ["bureauID", "bureauName"],
        include: [
          {
            model: Service,
            attributes: ["servID", "serviceName"],
            include: [{ model: Structure, attributes: ["structureID", "structureName"] }],
          },
        ],
      },
    ],
  },
  {
    model: Compte,
    attributes: ["userId", "username"],
    include: [{ model: Personne, attributes: ["nom", "prenom"] }],
  },
];

const findOr404 = async (id, options = {}) => {
  const material = await Material.findByPk(id, options);
  if (!material) throw new ApiError("Matériel non trouvé", 404);
  return material;
};

exports.createMaterial = catchAsync(async (req, res) => {
  res.status(201).json(await Material.create(pick(req.body)));
});

// The place filters, from the room up to the structure.
const PLACE_FILTERS = {
  salleID: "salleID",
  bureauID: "$Salle.bureauID$",
  servID: "$Salle.Bureau.servID$",
  structureID: "$Salle.Bureau.Service.structureID$",
};

/** The conditions of a list query: state, type, account in charge, place and text. */
const filtersOf = (query) => {
  /** @type {import("sequelize").WhereOptions & Record<string | symbol, unknown>} */
  const where = {};
  if (query.stateID !== undefined) where.stateID = query.stateID;
  if (query.type !== undefined) where.type = query.type;
  if (query.respID !== undefined) where.respID = query.respID;
  for (const [param, column] of Object.entries(PLACE_FILTERS)) {
    if (query[param] !== undefined) where[column] = query[param];
  }
  if (query.q) {
    const pattern = `%${query.q.replace(/[\\%_]/g, "\\$&")}%`;
    where[Op.or] = ["materialName", "model", "desc"].map((column) => ({ [column]: { [Op.like]: pattern } }));
  }
  return where;
};

/** One page of the equipment matching the filters, by name. */
exports.getAllMaterials = catchAsync(async (req, res) => {
  const page = req.query.page || 1;
  const pageSize = req.query.pageSize || 20;
  const { rows, count } = await Material.findAndCountAll({
    where: filtersOf(req.query),
    include: DETAILS,
    order: [
      ["materialName", "ASC"],
      ["materialID", "ASC"],
    ],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });
  res.status(200).json({
    data: rows,
    meta: { page, pageSize, total: count, pages: Math.ceil(count / pageSize) },
  });
});

exports.getMaterialById = catchAsync(async (req, res) => {
  res.status(200).json(await findOr404(req.params.id, { include: DETAILS }));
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

/**
 * The repair history of a piece of equipment: its requests, latest first,
 * each with its technician and its report.
 */
exports.getMaterialHistory = catchAsync(async (req, res) => {
  await findOr404(req.params.id);
  const demandes = await Demande.findAll({
    where: { materialID: req.params.id },
    attributes: ["id", "type", "desc", "status", "remarque", "date", "takenAt", "closedAt"],
    include: [
      {
        model: Compte,
        as: "technicien",
        attributes: ["userId", "username"],
        include: [{ model: Personne, attributes: ["nom", "prenom"] }],
      },
      { model: Rapport, attributes: ["id", "context", "date"] },
    ],
    order: [
      ["date", "DESC"],
      ["id", "DESC"],
    ],
  });
  res.status(200).json(demandes);
});

const EXPORT_HEADER = [
  "ID",
  "Nom",
  "Type",
  "Modèle",
  "État",
  "Structure",
  "Service",
  "Bureau",
  "Salle",
  "Responsable",
  "Description",
];

/** The inventory matching the filters, every page at once, as a CSV file. */
exports.exportMaterials = catchAsync(async (req, res) => {
  const materials = await Material.findAll({
    where: filtersOf(req.query),
    include: DETAILS,
    order: [
      ["materialName", "ASC"],
      ["materialID", "ASC"],
    ],
  });
  const rows = materials.map((material) => {
    const { Salle: salle, State: state, Compte: compte } = /** @type {any} */ (material);
    const bureau = salle?.Bureau;
    const service = bureau?.Service;
    const person = compte?.Personne;
    return [
      material.materialID,
      material.materialName,
      material.type,
      material.model,
      state?.stateName,
      service?.Structure?.structureName,
      service?.serviceName,
      bureau?.bureauName,
      salle?.salleName,
      person ? `${person.prenom} ${person.nom}` : compte?.username,
      material.desc,
    ];
  });
  const day = new Date().toISOString().slice(0, 10);
  res.attachment(`inventaire-${day}.csv`);
  res.type("text/csv; charset=utf-8");
  res.status(200).send(toCsv(EXPORT_HEADER, rows));
});
