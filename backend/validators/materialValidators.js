const { body, query } = require("express-validator");
const validate = require("./validate");
const { idParam, name, reference } = require("./common");

/** The kinds of equipment the forms offer. */
const MATERIAL_TYPES = ["Ordinateur", "Imprimante", "Autre"];

// The fields a new item must have; an update may leave any of them out.
const required = () => [
  body("type", `Le type doit être l'un de : ${MATERIAL_TYPES.join(", ")}.`).isIn(MATERIAL_TYPES),
  name("materialName", "Le nom du matériel"),
  name("model", "Le modèle"),
  reference("salleID", "La salle"),
  reference("stateID", "L'état"),
  reference("respID", "Le responsable"),
];

// Optional everywhere, and null clears it: kept out of required() so that an
// update's .optional() does not take away the null.
const desc = () =>
  body("desc", "La description fait 255 caractères au plus.")
    .optional({ values: "null" })
    .isString()
    .isLength({ max: 255 });

exports.MATERIAL_TYPES = MATERIAL_TYPES;
exports.createMaterialValidator = validate([...required(), desc()]);
exports.updateMaterialValidator = validate([
  idParam(),
  ...required().map((chain) => chain.optional()),
  desc(),
]);
exports.materialIdValidator = validate([idParam()]);

exports.materialQueryValidator = validate([
  ...["stateID", "respID", "salleID", "bureauID", "servID", "structureID"].map((field) =>
    query(field, `Le filtre ${field} doit être un identifiant.`).optional().isInt({ min: 1 }).toInt(),
  ),
  query("type", `Le type doit être l'un de : ${MATERIAL_TYPES.join(", ")}.`)
    .optional()
    .isIn(MATERIAL_TYPES),
  query("page", "La page doit être un nombre positif.").optional().isInt({ min: 1 }).toInt(),
  query("pageSize", "La taille de page va de 1 à 100.").optional().isInt({ min: 1, max: 100 }).toInt(),
  query("q", "La recherche fait 100 caractères au plus.").optional().isString().trim().isLength({ max: 100 }),
]);
