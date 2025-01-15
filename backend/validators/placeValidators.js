const validate = require("./validate");
const { idParam, name, reference } = require("./common");

const rules = {
  structure: () => [name("structureName", "Le nom de la structure")],
  service: () => [name("serviceName", "Le nom du service"), reference("structureID", "La structure")],
  bureau: () => [name("bureauName", "Le nom du bureau"), reference("servID", "Le service")],
  salle: () => [name("salleName", "Le nom de la salle"), reference("bureauID", "Le bureau")],
};

/** For each kind of place: the rules to create one and to change one (every field optional). */
const validatorsFor = (kind) => ({
  create: validate(rules[kind]()),
  update: validate([idParam(), ...rules[kind]().map((chain) => chain.optional())]),
  id: validate([idParam()]),
});

module.exports = { validatorsFor };
