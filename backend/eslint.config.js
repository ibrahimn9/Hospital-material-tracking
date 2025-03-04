const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  { ignores: ["coverage/"] },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "commonjs",
      globals: globals.node,
    },
    rules: {
      // Express tells error handlers by their four parameters: `next` may go unused.
      "no-unused-vars": ["error", { argsIgnorePattern: "^(_|next$)", ignoreRestSiblings: true }],
      eqeqeq: ["error", "smart"],
      "no-console": "error",
    },
  },
  {
    files: ["tests/**"],
    languageOptions: { globals: globals.jest },
  },
  {
    // Command-line scripts print to the terminal.
    files: ["scripts/**", "config/index.js"],
    rules: { "no-console": "off" },
  },
];
