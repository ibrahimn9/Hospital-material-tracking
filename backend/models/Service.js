const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

/**
 * A service (department) of a structure.
 * @typedef {object} ServiceAttributes
 * @property {number} servID
 * @property {string} serviceName
 * @property {number} structureID
 */

const Service = /** @type {import("./types").ModelOf<ServiceAttributes>} */ (
  sequelize.define(
    "Services",
    {
      servID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      serviceName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      structureID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "structures",
          key: "structureID",
        },
      },
    },
    {
      tableName: "services",
    },
  )
);

module.exports = Service;
