const {
  createMaterialValidator,
  updateMaterialValidator,
  materialQueryValidator,
} = require("../../validators/materialValidators");
const { createCompteValidator } = require("../../validators/compteValidators");
const { rejectDemandeValidator, closeDemandeValidator } = require("../../validators/demandeValidators");
const catchAsync = require("../../utils/catchAsync");

/**
 * Runs a validator's middlewares on a fake request, as Express would: the
 * error passed to next, if any, and the request as the validators left it.
 */
const run = async (middlewares, { body = {}, query = {}, params = {} } = {}) => {
  const req = /** @type {any} */ ({ body, query, params });
  for (const middleware of middlewares) {
    const error = await new Promise((resolve) => middleware(req, {}, resolve));
    if (error) return { error, req };
  }
  return { error: undefined, req };
};

const material = {
  type: "Ordinateur",
  materialName: " PC accueil ",
  model: "Dell",
  salleID: "3",
  stateID: 1,
  respID: 2,
};

describe("equipment validators", () => {
  it("lets a complete item through, trimmed and with numeric ids", async () => {
    const { error, req } = await run(createMaterialValidator, { body: { ...material } });
    expect(error).toBeUndefined();
    expect(req.body).toMatchObject({ materialName: "PC accueil", salleID: 3 });
  });

  it("names every problem in one message", async () => {
    const { error } = await run(createMaterialValidator, { body: { type: "Fax", materialName: "" } });
    expect(error.statusCode).toBe(400);
    expect(error.message).toMatch(/type doit être/);
    expect(error.message).toMatch(/nom du matériel est requis/);
    expect(error.message).toMatch(/salle est invalide/);
  });

  it("takes a null description on create and on update, but not a long one", async () => {
    expect((await run(createMaterialValidator, { body: { ...material, desc: null } })).error).toBeUndefined();
    const update = (body) => run(updateMaterialValidator, { params: { id: "5" }, body });
    expect((await update({ desc: null })).error).toBeUndefined();
    expect((await update({ desc: "x".repeat(256) })).error.message).toMatch(/255 caractères/);
  });

  it("lets an update leave out every field", async () => {
    const { error, req } = await run(updateMaterialValidator, {
      params: { id: "5" },
      body: { stateID: "2" },
    });
    expect(error).toBeUndefined();
    expect(req.params.id).toBe(5);
    expect(req.body.stateID).toBe(2);
  });

  it("bounds the filters and the page size of the list", async () => {
    const list = (query) => run(materialQueryValidator, { query });
    expect((await list({ pageSize: "100", page: "2", respID: "4" })).error).toBeUndefined();
    expect((await list({ pageSize: "101" })).error.message).toMatch(/1 à 100/);
    expect((await list({ page: "0" })).error.message).toMatch(/page doit être/);
    expect((await list({ respID: "moi" })).error.message).toMatch(/respID/);
  });
});

describe("account validators", () => {
  const account = {
    username: "n.kaci",
    password: "Kaci2025",
    typeName: "technicien",
    nom: "Kaci",
    prenom: "Nadia",
    date_naissance: "1991-03-14",
  };

  it("lets a complete account through", async () => {
    expect((await run(createCompteValidator, { body: { ...account } })).error).toBeUndefined();
  });

  it("refuses a username with spaces, an unknown role and a loose date", async () => {
    const { error } = await run(createCompteValidator, {
      body: { ...account, username: "n kaci", typeName: "root", date_naissance: "14/03/1991" },
    });
    expect(error.message).toMatch(/nom d'utilisateur/);
    expect(error.message).toMatch(/type de compte/);
    expect(error.message).toMatch(/AAAA-MM-JJ/);
  });
});

describe("request workflow validators", () => {
  it("asks for a reason to reject, blanks not counted", async () => {
    const { error } = await run(rejectDemandeValidator, { params: { id: "1" }, body: { remarque: "   " } });
    expect(error.message).toMatch(/raison du refus/);
  });

  it("bounds the report of a closed request", async () => {
    const close = (context) => run(closeDemandeValidator, { params: { id: "1" }, body: { context } });
    expect((await close("Carte mère changée")).error).toBeUndefined();
    expect((await close("x".repeat(5001))).error.message).toMatch(/5000 caractères/);
  });
});

describe("catchAsync", () => {
  it("hands a failed handler's error to Express", async () => {
    const failure = new Error("boom");
    const next = jest.fn();
    await catchAsync(async () => {
      throw failure;
    })({}, {}, next);
    await new Promise((resolve) => setImmediate(resolve));
    expect(next).toHaveBeenCalledWith(failure);
  });
});
