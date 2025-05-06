import js from "@eslint/js";
import globals from "globals";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

export default [
  { ignores: ["dist"] },
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: "latest",
        ecmaFeatures: { jsx: true },
        sourceType: "module",
      },
    },
    settings: { react: { version: "18.3" } },
    plugins: {
      react,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      "jsx-a11y": jsxA11y,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...react.configs["jsx-runtime"].rules,
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      "react/jsx-no-target-blank": "off",
      // Props are documented in JSDoc where they are not obvious; runtime
      // PropTypes are gone from React 19 and would only add noise here.
      "react/prop-types": "off",
      // <RequireRole role="admin"> is an app role, not an ARIA one.
      "jsx-a11y/aria-role": ["error", { ignoreNonDOM: true }],
      // A context's hook lives next to its provider.
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true, allowExportNames: ["useStateContext", "useConfirm"] },
      ],
    },
  },
  {
    // The tool configs run in Node, not in the browser.
    files: ["*.config.js"],
    languageOptions: { globals: globals.node },
  },
];
