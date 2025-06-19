const fs = require("fs");
const path = require("path");
const app = require("../../app");
const spec = require("../../docs/openapi");

const BASE = "/api/v1";
const METHODS = ["get", "post", "put", "patch", "delete"];

/** "/api/v1/materials" from the pattern Express keeps for a mounted router. */
const mountOf = (layer) =>
  layer.regexp.source.replace(/^\^/, "").replace("\\/?(?=\\/|$)", "").replace(/\\\//g, "/");

/** Every "METHOD /path" the app serves under /api/v1, in OpenAPI's {id} form. */
const routesOfApp = () => {
  const routes = new Set();
  const add = (prefix, route) => {
    const full = `${prefix}${route.path === "/" ? "" : route.path}`.replace(/:(\w+)/g, "{$1}");
    if (!full.startsWith(BASE)) return;
    for (const method of Object.keys(route.methods))
      routes.add(`${method.toUpperCase()} ${full.slice(BASE.length)}`);
  };
  for (const layer of app._router.stack) {
    if (layer.route) add("", layer.route);
    else if (layer.name === "router") {
      for (const inner of layer.handle.stack) if (inner.route) add(mountOf(layer), inner.route);
    }
  }
  return routes;
};

const routesOfSpec = () =>
  new Set(
    Object.entries(spec.paths).flatMap(([route, item]) =>
      METHODS.filter((method) => item[method]).map((method) => `${method.toUpperCase()} ${route}`),
    ),
  );

describe("the OpenAPI document", () => {
  it("describes every route of the API", () => {
    const documented = routesOfSpec();
    const missing = [...routesOfApp()].filter((route) => !documented.has(route));
    expect(missing).toEqual([]);
  });

  it("describes no route the API does not have", () => {
    const served = routesOfApp();
    const extra = [...routesOfSpec()].filter((route) => !served.has(route));
    expect(extra).toEqual([]);
  });

  it("finds about thirty routes, so the walk above did not come back empty", () => {
    expect(routesOfApp().size).toBeGreaterThan(30);
  });

  it("gives every operation a summary and a success answer", () => {
    for (const [route, item] of Object.entries(spec.paths)) {
      for (const method of METHODS.filter((m) => item[m])) {
        const operation = item[method];
        expect({ route: `${method} ${route}`, summary: Boolean(operation.summary) }).toEqual({
          route: `${method} ${route}`,
          summary: true,
        });
        const codes = Object.keys(operation.responses);
        expect(codes.some((code) => code.startsWith("2"))).toBe(true);
      }
    }
  });

  it("only points at components it defines", () => {
    const text = JSON.stringify(spec);
    const refs = [...text.matchAll(/"#\/components\/(\w+)\/(\w+)"/g)];
    const unknown = refs.filter(([, kind, name]) => !spec.components[kind]?.[name]).map(([ref]) => ref);
    expect(unknown).toEqual([]);
  });

  it("states the version of the API package", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, "../../package.json"), "utf8"));
    expect(spec.info.version).toBe(pkg.version);
  });
});
