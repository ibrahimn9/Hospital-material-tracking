/**
 * The code finds account types and equipment states by name, so each name
 * must stand for a single row.
 */

module.exports = {
  async up({ context: { queryInterface } }) {
    await queryInterface.addIndex("types", ["TypeName"], { name: "types_name_unique", unique: true });
    await queryInterface.addIndex("states", ["stateName"], { name: "states_name_unique", unique: true });
  },

  async down({ context: { queryInterface } }) {
    await queryInterface.removeIndex("states", "states_name_unique");
    await queryInterface.removeIndex("types", "types_name_unique");
  },
};
