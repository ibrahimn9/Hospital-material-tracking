/**
 * The status replaces the old free-text decision ("attente" or "traité").
 */

module.exports = {
  async up({ context: { queryInterface } }) {
    await queryInterface.removeColumn("demandes", "decision");
  },

  async down({ context: { queryInterface, Sequelize } }) {
    await queryInterface.addColumn("demandes", "decision", { type: Sequelize.STRING, allowNull: true });
    await queryInterface.sequelize.query(
      "UPDATE demandes SET decision = CASE WHEN status = 'terminee' THEN 'traité' ELSE 'attente' END",
    );
  },
};
