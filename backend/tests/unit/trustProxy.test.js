describe("TRUST_PROXY", () => {
  afterEach(() => {
    delete process.env.TRUST_PROXY;
    jest.resetModules();
  });

  /** The app's trust proxy setting, loaded with the given environment value. */
  const trustProxyWith = async (value) => {
    jest.resetModules();
    if (value !== undefined) process.env.TRUST_PROXY = value;
    const app = require("../../app");
    await require("../../config/database").close();
    return app.get("trust proxy");
  };

  it("trusts no proxy by default", async () => {
    expect(await trustProxyWith(undefined)).toBe(0);
  });

  it("trusts the given number of proxies", async () => {
    expect(await trustProxyWith("1")).toBe(1);
  });
});
