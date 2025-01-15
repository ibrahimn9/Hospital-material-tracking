const { body, param } = require("express-validator");

/** A positive integer id in the URL. */
const idParam = () => param("id", "Identifiant invalide.").isInt({ min: 1 }).toInt();

/** A required name: trimmed, 1 to `max` characters. */
const name = (field, label, max = 100) =>
  body(field, `${label} est requis (${max} caractères au plus).`).isString().trim().isLength({ min: 1, max });

/** A reference to another row: a positive integer. */
const reference = (field, label) => body(field, `${label} est invalide.`).isInt({ min: 1 }).toInt();

module.exports = { idParam, name, reference };
