const { body } = require("express-validator");
const validate = require("./validate");
const { reference } = require("./common");

exports.createRapportValidator = validate([
  reference("idDemande", "La demande"),
  body("context", "Le rapport est requis (5000 caractères au plus).").isString().trim().isLength({ min: 1, max: 5000 }),
]);
