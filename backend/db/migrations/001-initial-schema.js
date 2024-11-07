/**
 * The tables of the prototype, which used to be created by sequelize.sync():
 * the facility (structures → services → bureaux → salles), the equipment and
 * its states, the accounts with their person and type, the repair requests
 * and their reports.
 *
 * Deleting a place that still holds something is refused (RESTRICT); the
 * requests of a deleted account and the report of a deleted request go
 * with them (CASCADE).
 */

const id = (Sequelize) => ({
  type: Sequelize.INTEGER,
  primaryKey: true,
  autoIncrement: true,
  allowNull: false,
});

const timestamps = (Sequelize) => ({
  createdAt: { type: Sequelize.DATE, allowNull: false },
  updatedAt: { type: Sequelize.DATE, allowNull: false },
});

const reference = (Sequelize, table, key, { allowNull = false, onDelete = "RESTRICT" } = {}) => ({
  type: Sequelize.INTEGER,
  allowNull,
  references: { model: table, key },
  onUpdate: "CASCADE",
  onDelete,
});

module.exports = {
  async up({ context: { queryInterface, Sequelize } }) {
    await queryInterface.createTable("structures", {
      structureID: id(Sequelize),
      structureName: { type: Sequelize.STRING, allowNull: false },
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("services", {
      servID: id(Sequelize),
      serviceName: { type: Sequelize.STRING, allowNull: false },
      structureID: reference(Sequelize, "structures", "structureID"),
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("bureaux", {
      bureauID: id(Sequelize),
      bureauName: { type: Sequelize.STRING, allowNull: false },
      servID: reference(Sequelize, "services", "servID"),
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("salles", {
      salleID: id(Sequelize),
      salleName: { type: Sequelize.STRING, allowNull: false },
      bureauID: reference(Sequelize, "bureaux", "bureauID"),
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("states", {
      stateID: id(Sequelize),
      stateName: { type: Sequelize.STRING, allowNull: false },
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("types", {
      typeID: id(Sequelize),
      TypeName: { type: Sequelize.STRING, allowNull: false },
    });

    await queryInterface.createTable("personnes", {
      persID: id(Sequelize),
      nom: { type: Sequelize.STRING, allowNull: false },
      prenom: { type: Sequelize.STRING, allowNull: false },
      date_naissance: { type: Sequelize.DATEONLY, allowNull: false },
    });

    await queryInterface.createTable("comptes", {
      userId: id(Sequelize),
      username: { type: Sequelize.STRING, allowNull: false, unique: true },
      password: { type: Sequelize.STRING, allowNull: false },
      typeID: reference(Sequelize, "types", "typeID", { allowNull: true }),
      persID: reference(Sequelize, "personnes", "persID", {
        allowNull: true,
        onDelete: "SET NULL",
      }),
    });

    await queryInterface.createTable("materials", {
      materialID: id(Sequelize),
      type: { type: Sequelize.STRING, allowNull: false },
      materialName: { type: Sequelize.STRING, allowNull: false },
      respID: reference(Sequelize, "comptes", "userId"),
      salleID: reference(Sequelize, "salles", "salleID"),
      model: { type: Sequelize.STRING, allowNull: false },
      desc: { type: Sequelize.STRING, allowNull: true },
      stateID: reference(Sequelize, "states", "stateID"),
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("demandes", {
      id: id(Sequelize),
      idCompte: reference(Sequelize, "comptes", "userId", { onDelete: "CASCADE" }),
      date: { type: Sequelize.DATE, allowNull: true },
      type: { type: Sequelize.STRING, allowNull: false },
      desc: { type: Sequelize.STRING, allowNull: true },
      remarque: { type: Sequelize.STRING, allowNull: true },
      decision: { type: Sequelize.STRING, allowNull: true },
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("rapports", {
      id: id(Sequelize),
      idCompte: reference(Sequelize, "comptes", "userId"),
      idDemande: reference(Sequelize, "demandes", "id", { onDelete: "CASCADE" }),
      date: { type: Sequelize.DATE, allowNull: true },
      context: { type: Sequelize.TEXT, allowNull: false },
      ...timestamps(Sequelize),
    });
  },

  async down({ context: { queryInterface } }) {
    for (const table of [
      "rapports",
      "demandes",
      "materials",
      "comptes",
      "personnes",
      "types",
      "states",
      "salles",
      "bureaux",
      "services",
      "structures",
    ]) {
      await queryInterface.dropTable(table);
    }
  },
};
