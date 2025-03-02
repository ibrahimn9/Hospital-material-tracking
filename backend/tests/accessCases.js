const { app, request, signedIn } = require("./helpers");

/**
 * The access rules of a resource whose list any signed-in account may read
 * and that only administrators may change.
 */
const readableByAllWritableByAdmins = (path, validBody) => {
  it("refuses visitors without a session", async () => {
    await request(app).get(path).expect(401);
    await request(app).post(path).send(validBody()).expect(401);
  });

  it("lets every account read the list", async () => {
    const { agent } = await signedIn("utilisateur");
    await agent.get(path).expect(200);
  });

  it("keeps changes to administrators", async () => {
    const { agent } = await signedIn("technicien");
    await agent.post(path).send(validBody()).expect(403);
  });

  it("lets an administrator add one", async () => {
    const { agent } = await signedIn("admin");
    await agent
      .post(path)
      .send(await validBody())
      .expect(201);
  });
};

module.exports = { readableByAllWritableByAdmins };
