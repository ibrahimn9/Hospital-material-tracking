/**
 * The rows the application relies on: the three account types, whose names
 * decide what an account may do, and the states of the equipment. The web
 * app refers to the states by these ids.
 */

const TYPES = ["admin", "technicien", "utilisateur"];
const STATES = [
  { stateID: 1, stateName: "actif" },
  { stateID: 2, stateName: "endommagé" },
  { stateID: 3, stateName: "maintenance" },
];

module.exports = {
  async up({ context: { queryInterface } }) {
    const now = new Date();
    await queryInterface.bulkInsert(
      "types",
      TYPES.map((TypeName) => ({ TypeName })),
    );
    await queryInterface.bulkInsert(
      "states",
      STATES.map((state) => ({ ...state, createdAt: now, updatedAt: now })),
    );
  },

  async down({ context: { queryInterface, Sequelize } }) {
    const { Op } = Sequelize;
    await queryInterface.bulkDelete("states", { stateID: { [Op.in]: STATES.map((s) => s.stateID) } });
    await queryInterface.bulkDelete("types", { TypeName: { [Op.in]: TYPES } });
  },
};
