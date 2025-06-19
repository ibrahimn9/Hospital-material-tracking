const fs = require("fs");
const path = require("path");
const YAML = require("yaml");

/** The OpenAPI document of the API (docs/openapi.yaml), read once. */
const spec = YAML.parse(fs.readFileSync(path.join(__dirname, "openapi.yaml"), "utf8"));

module.exports = spec;
