const { body } = require("express-validator");
const validate = require("./validate");
const { name } = require("./common");

exports.loginValidator = validate([
  body("username", "Le nom d'utilisateur est requis.").isString().trim().notEmpty(),
  body("password", "Le mot de passe est requis.").isString().notEmpty(),
]);

exports.changePasswordValidator = validate([
  body("currentPassword", "Le mot de passe actuel est requis.").isString().notEmpty(),
  body("newPassword", "Le nouveau mot de passe est requis.").isString().notEmpty(),
]);

exports.profileValidator = validate([
  name("nom", "Le nom", 60).optional(),
  name("prenom", "Le prénom", 60).optional(),
]);
