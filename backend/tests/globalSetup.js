/**
 * Runs once before the integration tests: recreates the test database and
 * applies every migration, so each run starts from the same empty schema.
 */
module.exports = async () => {
  process.env.NODE_ENV = "test";
  const mysql = require("mysql2/promise");
  const config = require("../config");
  if (!config.db.name.endsWith("_test")) {
    throw new Error(`Refusing to reset "${config.db.name}": the test database name must end in _test`);
  }

  const connection = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
  });
  await connection.query(`DROP DATABASE IF EXISTS \`${config.db.name}\``);
  await connection.query(`CREATE DATABASE \`${config.db.name}\``);
  await connection.end();

  const { migrator, sequelize } = require("../db/migrator");
  migrator.options.logger = undefined;
  await migrator.up();
  await sequelize.close();
};
