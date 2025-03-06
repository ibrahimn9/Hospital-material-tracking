const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

/**
 * A piece of equipment, in a room, under the responsibility of an account.
 * @typedef {object} MaterialAttributes
 * @property {number} materialID
 * @property {string} type
 * @property {string} materialName
 * @property {number} respID
 * @property {number} salleID
 * @property {string} model
 * @property {string | null} desc
 * @property {number} stateID
 */

const Material = /** @type {import("./types").ModelOf<MaterialAttributes>} */ (
  sequelize.define(
    "Material",
    {
      materialID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      materialName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      respID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "comptes",
          key: "userId",
        },
      },
      salleID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "salles",
          key: "salleID",
        },
      },
      model: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      desc: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      stateID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "states",
          key: "stateID",
        },
      },
    },
    {
      tableName: "materials",
    },
  )
);

module.exports = Material;
