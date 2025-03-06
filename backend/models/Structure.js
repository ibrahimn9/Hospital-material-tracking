const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

/**
 * A structure: the top of the facility, such as a hospital or a polyclinic.
 * @typedef {object} StructureAttributes
 * @property {number} structureID
 * @property {string} structureName
 */

const Structure = /** @type {import("./types").ModelOf<StructureAttributes>} */ (
  sequelize.define(
    "Structures",
    {
      structureID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      structureName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      tableName: "structures",
    },
  )
);

module.exports = Structure;
