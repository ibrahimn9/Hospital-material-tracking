const { body } = require("express-validator");
const validate = require("./validate");
const { idParam, name } = require("./common");

const ACCOUNT_TYPES = ["admin", "technicien", "utilisateur"];

const rules = () => [
  body("username", "Le nom d'utilisateur fait 3 à 50 lettres, chiffres, points, tirets ou soulignés.")
    .isString()
    .trim()
    .matches(/^[A-Za-z0-9._-]{3,50}$/),
  // Its strength is checked where it is hashed, for every write path.
  body("password", "Le mot de passe est requis.").isString().notEmpty(),
  body("typeName", `Le type de compte doit être l'un de : ${ACCOUNT_TYPES.join(", ")}.`).isIn(ACCOUNT_TYPES),
  name("nom", "Le nom", 60),
  name("prenom", "Le prénom", 60),
  body("date_naissance", "La date de naissance doit être une date (AAAA-MM-JJ).").isISO8601({ strict: true }),
];

exports.createCompteValidator = validate(rules());
exports.updateCompteValidator = validate([idParam(), ...rules().map((chain) => chain.optional())]);
exports.compteIdValidator = validate([idParam()]);
