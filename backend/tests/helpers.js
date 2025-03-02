const request = require("supertest");
const app = require("../app");
const { Compte, Personne, Type } = require("../models");

let counter = 0;

// Each test file loads this module again, so the counter alone repeats.
const runId = Date.now().toString(36);

/** A name no other row of the test run has, for columns that must be unique. */
const uniqueName = (base) => {
  counter += 1;
  return `${base} ${runId}-${counter}`;
};

/** Creates an account of the given type and returns it with its password. */
const createAccount = async (typeName = "utilisateur", overrides = {}) => {
  counter += 1;
  const password = "Secret12345";
  const type = await Type.findOne({ where: { TypeName: typeName } });
  const personne = await Personne.create({
    nom: "Test",
    prenom: `N${counter}`,
    date_naissance: "1990-01-01",
  });
  const compte = await Compte.create({
    username: `${typeName}${counter}_${Date.now()}`,
    password,
    typeID: type.typeID,
    persID: personne.persID,
    ...overrides,
  });
  return { compte, password };
};

/** A supertest agent signed in as a new account of the given type. */
const signedIn = async (typeName) => {
  const { compte, password } = await createAccount(typeName);
  const agent = request.agent(app);
  await agent.post("/api/v1/auth/login").send({ username: compte.username, password }).expect(200);
  return { agent, compte };
};

module.exports = { app, request, createAccount, signedIn, uniqueName };
