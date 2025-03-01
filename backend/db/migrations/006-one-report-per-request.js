/**
 * A request has a single report: writing again replaces it. The index makes
 * two technicians closing the same request at once fail instead of leaving
 * two reports.
 */

module.exports = {
  async up({ context: { queryInterface } }) {
    await queryInterface.addIndex("rapports", ["idDemande"], {
      name: "rapports_demande_unique",
      unique: true,
    });
  },

  async down({ context: { queryInterface } }) {
    // The foreign key needs an index on the column: add a plain one first.
    await queryInterface.addIndex("rapports", ["idDemande"], { name: "rapports_demande" });
    await queryInterface.removeIndex("rapports", "rapports_demande_unique");
  },
};
