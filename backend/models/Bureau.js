const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

/**
 * An office of a service.
 * @typedef {object} BureauAttributes
 * @property {number} bureauID
 * @property {string} bureauName
 * @property {number} servID
 */

const Bureau = /** @type {import("./types").ModelOf<BureauAttributes>} */ (
  sequelize.define(
    "Bureau",
    {
      bureauID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      bureauName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      servID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "services",
          key: "servID",
        },
      },
    },
    {
      tableName: "bureaux",
    },
  )
);

module.exports = Bureau;
