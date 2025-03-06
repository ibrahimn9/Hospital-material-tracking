const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

/**
 * An account type, which decides what the account may do: admin, technicien or utilisateur.
 * @typedef {object} TypeAttributes
 * @property {number} typeID
 * @property {string} TypeName
 */

const Type = /** @type {import("./types").ModelOf<TypeAttributes>} */ (
  sequelize.define(
    "Type",
    {
      typeID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      TypeName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      tableName: "types",
      timestamps: false,
    },
  )
);

module.exports = Type;
