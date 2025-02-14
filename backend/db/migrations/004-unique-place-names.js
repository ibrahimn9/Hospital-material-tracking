/**
 * Two places with the same name in the same parent cannot be told apart in
 * the forms: structure names are unique, and the name of a service, an
 * office or a room is unique within its parent.
 */

const INDEXES = [
  { table: "structures", fields: ["structureName"], name: "structures_name_unique" },
  { table: "services", fields: ["structureID", "serviceName"], name: "services_structure_name_unique" },
  { table: "bureaux", fields: ["servID", "bureauName"], name: "bureaux_service_name_unique" },
  { table: "salles", fields: ["bureauID", "salleName"], name: "salles_bureau_name_unique" },
];

module.exports = {
  async up({ context: { queryInterface } }) {
    for (const { table, fields, name } of INDEXES) {
      await queryInterface.addIndex(table, fields, { name, unique: true });
    }
  },

  async down({ context: { queryInterface } }) {
    for (const { table, fields, name } of INDEXES) {
      // MySQL now uses the index for the parent's foreign key: give the key
      // an index of its own before dropping this one.
      if (fields.length > 1) {
        await queryInterface.addIndex(table, [fields[0]], { name: `${table}_${fields[0]}` });
      }
      await queryInterface.removeIndex(table, name);
    }
  },
};
