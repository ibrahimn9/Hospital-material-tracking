const sequelize = require("../../config/database");
const { signedIn } = require("../helpers");

afterAll(() => sequelize.close());

/** A new waiting request filed by a new user, with that user's agent. */
const filed = async () => {
  const author = await signedIn("utilisateur");
  const { body } = await author.agent.post("/api/v1/demandes").send({ type: "Ordinateur", desc: "Ne démarre plus" }).expect(201);
  return { author, demande: body };
};

describe("POST /api/v1/demandes/:id/take", () => {
  it("assigns the request to the technician who takes it", async () => {
    const { demande } = await filed();
    expect(demande.status).toBe("en_attente");
    const tech = await signedIn("technicien");
    const { body } = await tech.agent.post(`/api/v1/demandes/${demande.id}/take`).expect(200);
    expect(body).toMatchObject({ status: "en_cours", assignedTo: tech.compte.userId });
    expect(new Date(body.takenAt).getTime()).toBeGreaterThan(Date.now() - 60000);
  });

  it("lets an administrator hand it to a technician", async () => {
    const { demande } = await filed();
    const admin = await signedIn("admin");
    const tech = await signedIn("technicien");
    const { body } = await admin.agent.post(`/api/v1/demandes/${demande.id}/take`).send({ technicianId: tech.compte.userId }).expect(200);
    expect(body.assignedTo).toBe(tech.compte.userId);
  });

  it("assigns only technicians", async () => {
    const { demande, author } = await filed();
    const admin = await signedIn("admin");
    const res = await admin.agent.post(`/api/v1/demandes/${demande.id}/take`).send({ technicianId: author.compte.userId }).expect(400);
    expect(res.body.message).toContain("technicien");
  });

  it("refuses to take a request twice", async () => {
    const { demande } = await filed();
    const tech = await signedIn("technicien");
    await tech.agent.post(`/api/v1/demandes/${demande.id}/take`).expect(200);
    const res = await tech.agent.post(`/api/v1/demandes/${demande.id}/take`).expect(409);
    expect(res.body.message).toContain("« En cours »");
  });

  it("keeps the action to technicians and administrators", async () => {
    const { demande, author } = await filed();
    await author.agent.post(`/api/v1/demandes/${demande.id}/take`).expect(403);
    const tech = await signedIn("technicien");
    await tech.agent.post("/api/v1/demandes/999999/take").expect(404);
  });
});
