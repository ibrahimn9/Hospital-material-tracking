/**
 * The equipment list is sorted by name and filtered by type; the place and
 * state filters use the indexes of their foreign keys.
 */

module.exports = {
  async up({ context: { queryInterface } }) {
    await queryInterface.addIndex("materials", ["materialName"], { name: "materials_name" });
    await queryInterface.addIndex("materials", ["type"], { name: "materials_type" });
  },

  async down({ context: { queryInterface } }) {
    await queryInterface.removeIndex("materials", "materials_type");
    await queryInterface.removeIndex("materials", "materials_name");
  },
};
