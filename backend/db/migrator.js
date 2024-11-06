const path = require("path");
const { Umzug, SequelizeStorage } = require("umzug");
const { Sequelize } = require("sequelize");
const sequelize = require("../config/database");

/**
 * Applies the files of db/migrations in name order and records each one in
 * the SequelizeMeta table, so every migration runs once per database.
 */
const migrator = new Umzug({
  migrations: {
    glob: path.join(__dirname, "migrations", "*.js").replace(/\\/g, "/"),
  },
  context: { queryInterface: sequelize.getQueryInterface(), Sequelize },
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
});

module.exports = { migrator, sequelize };
