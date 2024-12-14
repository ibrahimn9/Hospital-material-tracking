const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Compte = sequelize.define('Compte', {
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
    references: {
      model: "types",
      key: 'typeID',
    },
  },
  persID: {
    type: DataTypes.INTEGER,
    references: {
      model: "personnes",
      key: 'persID',
    },
  },
}, {
  tableName: "comptes",
  timestamps: false,
  // The password hash is read only where it is checked: Compte.scope("withPassword").
  defaultScope: { attributes: { exclude: ["password"] } },
  scopes: { withPassword: { attributes: { include: ["password"] } } },
});

// Nor does it leave the API with an account that was just created or saved.
Compte.prototype.toJSON = function toJSON() {
  const values = { ...this.get() };
  delete values.password;
  return values;
};

module.exports = Compte;
