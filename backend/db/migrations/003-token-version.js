/**
 * A counter on each account, written into its session tokens. Raising it
 * ends every session opened before, as when the password changes.
 */

module.exports = {
  async up({ context: { queryInterface, Sequelize } }) {
    await queryInterface.addColumn("comptes", "tokenVersion", {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    });
  },

  async down({ context: { queryInterface } }) {
    await queryInterface.removeColumn("comptes", "tokenVersion");
  },
};
