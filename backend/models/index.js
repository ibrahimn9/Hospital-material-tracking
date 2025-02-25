const Compte = require("./Compte");
const Personne = require("./Personne");
const Type = require("./Type");
const Material = require("./Material");
const Salle = require("./Salle");
const Bureau = require("./Bureau");
const Service = require("./Service");
const State = require("./State");
const Structure = require("./Structure");
const Demande = require("./Demande");
const Rapport = require("./Rapport");

// Define relationships
Compte.belongsTo(Personne, { foreignKey: "persID" });
Compte.belongsTo(Type, { foreignKey: "typeID" });

Material.belongsTo(Salle, { foreignKey: "salleID" });
Material.belongsTo(State, { foreignKey: "stateID" });
Material.belongsTo(Compte, { foreignKey: "respID" });

State.hasMany(Material, { foreignKey: "stateID" });

Salle.belongsTo(Bureau, { foreignKey: "bureauID" });

Bureau.belongsTo(Service, { foreignKey: "servID" });

Service.belongsTo(Structure, { foreignKey: "structureID" });

Rapport.belongsTo(Demande, { foreignKey: "idDemande" });
Demande.hasOne(Rapport, { foreignKey: "idDemande" });
Rapport.belongsTo(Compte, { foreignKey: "idCompte" });

Demande.belongsTo(Compte, { foreignKey: "idCompte" });
Demande.belongsTo(Material, { foreignKey: "materialID" });
Demande.belongsTo(Compte, { as: "technicien", foreignKey: "assignedTo" });
Material.hasMany(Demande, { foreignKey: "materialID" });

module.exports = {
  Compte,
  Personne,
  Type,
  Material,
  Structure,
  State,
  Service,
  Bureau,
  Salle,
  Demande,
  Rapport,
};
