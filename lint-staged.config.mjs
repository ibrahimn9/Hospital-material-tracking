import path from "node:path";

// Runs on the staged files before each commit (.husky/pre-commit): Prettier
// on everything it knows, then the ESLint of the workspace a file is in,
// started from that workspace so that it finds its own configuration.
const eslintIn = (workspace) => (files) => {
  const relative = files.map((file) => JSON.stringify(path.relative(workspace, file)));
  return `npm exec -w ${workspace} -- eslint --max-warnings 0 --no-warn-ignored ${relative.join(" ")}`;
};

export default {
  "*": "prettier --write --ignore-unknown",
  "backend/**/*.js": eslintIn("backend"),
  "frontend/**/*.{js,jsx}": eslintIn("frontend"),
};
