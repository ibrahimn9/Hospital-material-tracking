/**
 * The life of a repair request: waiting (en_attente), taken by a technician
 * (en_cours), then closed with a report (terminee) or refused (rejetee). A
 * request may name the equipment it is about. Requests already marked as
 * handled become terminee; the others wait.
 */

module.exports = {
  async up({ context: { queryInterface, Sequelize } }) {
    await queryInterface.addColumn("demandes", "status", {
      type: Sequelize.STRING(20),
      allowNull: false,
      defaultValue: "en_attente",
    });
    await queryInterface.sequelize.query("UPDATE demandes SET status = 'terminee' WHERE decision = 'traité'");
    await queryInterface.addColumn("demandes", "materialID", {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: "materials", key: "materialID" },
      onUpdate: "CASCADE",
      // The history stays when the equipment is removed.
      onDelete: "SET NULL",
    });
    await queryInterface.addColumn("demandes", "assignedTo", {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: "comptes", key: "userId" },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });
    await queryInterface.addColumn("demandes", "takenAt", { type: Sequelize.DATE, allowNull: true });
    await queryInterface.addColumn("demandes", "closedAt", { type: Sequelize.DATE, allowNull: true });
    await queryInterface.addIndex("demandes", ["status"], { name: "demandes_status" });
  },

  async down({ context: { queryInterface } }) {
    await queryInterface.removeIndex("demandes", "demandes_status");
    for (const column of ["closedAt", "takenAt", "assignedTo", "materialID", "status"]) {
      await queryInterface.removeColumn("demandes", column);
    }
  },
};
