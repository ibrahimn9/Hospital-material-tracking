const bcrypt = require("bcryptjs");
const { DataTypes } = require("sequelize");
const ApiError = require("../utils/ApiError");
const { passwordProblem } = require("../utils/passwordPolicy");
const sequelize = require("../config/database");

/**
 * An account. Its password is a bcrypt hash, left out of queries and JSON.
 * @typedef {object} CompteAttributes
 * @property {number} userId
 * @property {string} username
 * @property {string} password
 * @property {number} typeID
 * @property {number} persID
 * @property {number} tokenVersion
 * @property {import("./Type").TypeAttributes} [Type]
 * @property {import("./Personne").PersonneAttributes} [Personne]
 */

const Compte = /** @type {import("./types").ModelOf<CompteAttributes> & { HASH_ROUNDS: number }} */ (
  sequelize.define(
    "Compte",
    {
      userId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      typeID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "types",
          key: "typeID",
        },
      },
      persID: {
        type: DataTypes.INTEGER,
        references: {
          model: "personnes",
          key: "persID",
        },
      },
      // Raised to end every session of the account (see db/migrations/003).
      tokenVersion: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: "comptes",
      timestamps: false,
      // The password hash is read only where it is checked: Compte.scope("withPassword").
      defaultScope: { attributes: { exclude: ["password"] } },
      scopes: { withPassword: { attributes: { include: ["password"] } } },
    },
  )
);

// Every write path stores a hash: callers pass the password as typed.
Compte.addHook("beforeSave", async (/** @type {import("./types").InstanceOf<CompteAttributes>} */ compte) => {
  if (compte.changed("password") && compte.password) {
    const problem = passwordProblem(compte.password);
    if (problem) throw new ApiError(problem, 400);
    compte.password = await bcrypt.hash(compte.password, Compte.HASH_ROUNDS);
    // A new password ends the sessions opened with the old one.
    if (!compte.isNewRecord) compte.tokenVersion += 1;
  }
});
Compte.HASH_ROUNDS = require("../config").env === "test" ? 4 : 12;

// Nor does it leave the API with an account that was just created or saved.
Compte.prototype.toJSON = function toJSON() {
  const values = { ...this.get() };
  delete values.password;
  delete values.tokenVersion;
  return values;
};

module.exports = Compte;
