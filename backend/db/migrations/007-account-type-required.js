/**
 * An account without a type may do nothing at all: every account gets one.
 * The column keeps its foreign key; only its nullability changes.
 */

module.exports = {
  async up({ context: { queryInterface } }) {
    const [[{ missing }]] = await queryInterface.sequelize.query(
      "SELECT COUNT(*) AS missing FROM comptes WHERE typeID IS NULL",
    );
    if (Number(missing) > 0) {
      throw new Error(`${missing} account(s) have no type: give each one a type, then migrate again`);
    }
    await queryInterface.sequelize.query("ALTER TABLE comptes MODIFY typeID INTEGER NOT NULL");
  },

  async down({ context: { queryInterface } }) {
    await queryInterface.sequelize.query("ALTER TABLE comptes MODIFY typeID INTEGER NULL");
  },
};
