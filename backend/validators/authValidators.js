const { body } = require("express-validator");
const validate = require("./validate");

exports.loginValidator = validate([
  body("username", "Le nom d'utilisateur est requis.").isString().trim().notEmpty(),
  body("password", "Le mot de passe est requis.").isString().notEmpty(),
]);
