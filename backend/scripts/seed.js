/**
 * npm run db:seed             creates the first administrator account
 * npm run db:seed -- --demo   also fills an empty database with a demo
 *                             facility, accounts, equipment and requests
 *
 * Idempotent: an account that already exists is left as it is. Without
 * SEED_ADMIN_PASSWORD a random password is generated and printed once.
 */
require("../config").assertValid();
const crypto = require("crypto");
const sequelize = require("../config/database");
const { passwordProblem } = require("../utils/passwordPolicy");
const {
  Compte,
  Personne,
  Type,
  Structure,
  Service,
  Bureau,
  Salle,
  Material,
  Demande,
  Rapport,
} = require("../models");

const createAccount = async ({ username, password, typeName, nom, prenom }) => {
  if (await Compte.findOne({ where: { username } })) {
    console.log(`${username}: already exists`);
    return;
  }
  const type = await Type.findOne({ where: { TypeName: typeName } });
  if (!type) throw new Error(`Unknown account type "${typeName}": run npm run db:migrate first`);

  const generated = !password;
  let secret = password;
  while (!secret || (generated && passwordProblem(secret))) {
    secret = crypto.randomBytes(9).toString("base64url");
  }
  await sequelize.transaction(async (transaction) => {
    const personne = await Personne.create({ nom, prenom, date_naissance: "1990-01-01" }, { transaction });
    await Compte.create(
      {
        username,
        password: secret,
        typeID: type.typeID,
        persID: personne.persID,
      },
      { transaction },
    );
  });
  console.log(`${username}: created${generated ? `, password ${secret}` : ""}`);
};

const STATES = { actif: 1, endommage: 2, maintenance: 3 };

// structure → service → bureau → salles
const FACILITY = [
  {
    structure: "Siège de l'EPSP",
    services: [
      {
        service: "Administration",
        bureaux: [{ bureau: "Direction", salles: ["Bureau du directeur", "Secrétariat"] }],
      },
      { service: "Informatique", bureaux: [{ bureau: "Support", salles: ["Atelier", "Salle serveurs"] }] },
    ],
  },
  {
    structure: "Polyclinique Centre",
    services: [
      {
        service: "Médecine générale",
        bureaux: [{ bureau: "Consultations", salles: ["Cabinet 1", "Cabinet 2"] }],
      },
      {
        service: "Radiologie",
        bureaux: [{ bureau: "Imagerie", salles: ["Salle de radio", "Salle d'attente"] }],
      },
      { service: "Laboratoire", bureaux: [{ bureau: "Analyses", salles: ["Paillasse", "Réception"] }] },
    ],
  },
];

// [type, name, model, room, state, in charge: the technician unless "utilisateur"]
const EQUIPMENT = [
  ["Ordinateur", "PC direction", "Dell OptiPlex 7090", "Bureau du directeur", "actif"],
  ["Imprimante", "Imprimante secrétariat", "HP LaserJet Pro M404dn", "Secrétariat", "actif", "utilisateur"],
  ["Ordinateur", "PC secrétariat", "Lenovo ThinkCentre M70q", "Secrétariat", "endommage", "utilisateur"],
  ["Autre", "Serveur de fichiers", "Dell PowerEdge T150", "Salle serveurs", "actif"],
  ["Autre", "Onduleur", "APC Smart-UPS 1500", "Salle serveurs", "maintenance"],
  ["Ordinateur", "PC atelier", "HP ProDesk 400 G7", "Atelier", "actif"],
  ["Ordinateur", "PC cabinet 1", "Dell OptiPlex 3080", "Cabinet 1", "actif"],
  ["Ordinateur", "PC cabinet 2", "Dell OptiPlex 3080", "Cabinet 2", "maintenance"],
  ["Imprimante", "Imprimante consultations", "Canon i-SENSYS LBP223dw", "Cabinet 1", "actif"],
  ["Ordinateur", "Console radiologie", "HP Z2 G5", "Salle de radio", "actif"],
  ["Autre", "Écran d'appel", "Samsung QM43R", "Salle d'attente", "endommage"],
  ["Ordinateur", "PC laboratoire", "Lenovo ThinkCentre M75s", "Paillasse", "actif"],
  ["Imprimante", "Imprimante étiquettes", "Zebra ZD421", "Réception", "actif"],
];

const seedDemo = async () => {
  if ((await Structure.count()) > 0) {
    console.log("demo: the database already has a facility, nothing added");
    return;
  }
  const password = process.env.SEED_DEMO_PASSWORD || "Demo12345";
  await createAccount({
    username: "technicien",
    password,
    typeName: "technicien",
    nom: "Benali",
    prenom: "Karim",
  });
  await createAccount({
    username: "utilisateur",
    password,
    typeName: "utilisateur",
    nom: "Haddad",
    prenom: "Samia",
  });
  const technicien = await Compte.findOne({ where: { username: "technicien" } });
  const utilisateur = await Compte.findOne({ where: { username: "utilisateur" } });

  const salles = {};
  for (const { structure, services } of FACILITY) {
    const { structureID } = await Structure.create({ structureName: structure });
    for (const { service, bureaux } of services) {
      const { servID } = await Service.create({ serviceName: service, structureID });
      for (const { bureau, salles: names } of bureaux) {
        const { bureauID } = await Bureau.create({ bureauName: bureau, servID });
        for (const salleName of names) {
          salles[salleName] = (await Salle.create({ salleName, bureauID })).salleID;
        }
      }
    }
  }

  // The staff account looks after the secretariat, the technician the rest.
  for (const [type, materialName, model, room, state, inCharge] of EQUIPMENT) {
    await Material.create({
      type,
      materialName,
      model,
      salleID: salles[room],
      stateID: STATES[state],
      respID: (inCharge === "utilisateur" ? utilisateur : technicien).userId,
    });
  }

  const day = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
  const itemNamed = async (materialName) => (await Material.findOne({ where: { materialName } })).materialID;
  const printer = await itemNamed("Imprimante secrétariat");
  const pc = await itemNamed("PC secrétariat");

  // One request in each status, all filed by the staff account.
  const done = await Demande.create({
    idCompte: utilisateur.userId,
    materialID: printer,
    type: "Imprimante",
    desc: "Bourrage papier à chaque impression recto verso.",
    date: day(12),
    status: "terminee",
    assignedTo: technicien.userId,
    takenAt: day(11),
    closedAt: day(10),
  });
  await Rapport.create({
    idDemande: done.id,
    idCompte: technicien.userId,
    date: day(10),
    context: "Rouleau d'entraînement remplacé et imprimante nettoyée. Tests recto verso concluants.",
  });
  await Demande.create({
    idCompte: utilisateur.userId,
    materialID: printer,
    type: "Imprimante",
    desc: "Remplacer la cartouche de toner.",
    date: day(9),
    status: "rejetee",
    remarque: "Les cartouches se changent au secrétariat : il en reste deux dans l'armoire.",
    closedAt: day(9),
  });
  await Demande.create({
    idCompte: utilisateur.userId,
    materialID: pc,
    type: "Ordinateur",
    desc: "Le PC du secrétariat redémarre tout seul plusieurs fois par jour.",
    date: day(6),
    status: "en_cours",
    assignedTo: technicien.userId,
    takenAt: day(5),
  });
  await Demande.create({
    idCompte: utilisateur.userId,
    materialID: null,
    type: "Autre",
    desc: "Le lecteur de badges de la salle d'attente ne répond plus.",
    date: day(1),
  });
  console.log(
    `demo: ${Object.keys(salles).length} rooms, ${EQUIPMENT.length} pieces of equipment, 4 requests`,
  );
};

const main = async () => {
  await createAccount({
    username: process.env.SEED_ADMIN_USERNAME || "admin",
    password: process.env.SEED_ADMIN_PASSWORD,
    typeName: "admin",
    nom: process.env.SEED_ADMIN_NOM || "Administrateur",
    prenom: process.env.SEED_ADMIN_PRENOM || "Principal",
  });
  if (process.argv.includes("--demo")) await seedDemo();
};

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
