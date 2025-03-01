const { body } = require("express-validator");
const validate = require("./validate");
const { idParam, reference } = require("./common");
const { MATERIAL_TYPES } = require("./materialValidators");

const typeRule = () =>
  body("type", `Le type doit être l'un de : ${MATERIAL_TYPES.join(", ")}.`).isIn(MATERIAL_TYPES);
const textRule = (field, label) =>
  body(field, `${label} fait 255 caractères au plus.`)
    .optional({ values: "null" })
    .isString()
    .isLength({ max: 255 });

exports.createDemandeValidator = validate([
  typeRule(),
  textRule("desc", "La description"),
  reference("materialID", "Le matériel").optional({ values: "null" }),
]);

exports.updateDemandeValidator = validate([
  idParam(),
  typeRule().optional(),
  textRule("desc", "La description"),
  textRule("remarque", "La remarque"),
]);

exports.demandeIdValidator = validate([idParam()]);

exports.takeDemandeValidator = validate([idParam(), reference("technicianId", "Le technicien").optional()]);

exports.rejectDemandeValidator = validate([
  idParam(),
  body("remarque", "Indiquez la raison du refus (255 caractères au plus).")
    .isString()
    .trim()
    .isLength({ min: 1, max: 255 }),
]);

exports.closeDemandeValidator = validate([
  idParam(),
  body("context", "Le rapport est requis (5000 caractères au plus).")
    .isString()
    .trim()
    .isLength({ min: 1, max: 5000 }),
]);
