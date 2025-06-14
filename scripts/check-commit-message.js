#!/usr/bin/env node
/**
 * Checks the message of a commit against CONTRIBUTING.md: a subject of 72
 * characters at most, one sentence with no trailing period and no
 * "type(scope):" prefix, then a blank line before any body.
 *   node scripts/check-commit-message.js .git/COMMIT_EDITMSG
 * Run by the commit-msg hook of husky (.husky/commit-msg).
 */
const fs = require("fs");

const MAX_SUBJECT = 72;
// Messages git writes itself, kept as they are.
const GENERATED = /^(Merge |Revert "|fixup! |squash! |amend! )/;
const PREFIX = /^[a-z]+(\([^)]*\))?!?:\s/;

/** The problems of a commit message, as a list (empty when it is fine). */
const problemsOf = (message) => {
  // Lines git strips: comments and everything below the scissors line.
  const lines = message.split(/\r?\n/);
  const scissors = lines.findIndex((line) => line.startsWith("# ------------------------ >8"));
  const kept = (scissors === -1 ? lines : lines.slice(0, scissors)).filter((line) => !line.startsWith("#"));
  const [subject = "", second = ""] = kept;

  if (!subject.trim()) return ["The message is empty."];
  if (GENERATED.test(subject)) return [];

  const problems = [];
  if (subject.length > MAX_SUBJECT) {
    problems.push(`The subject has ${subject.length} characters: ${MAX_SUBJECT} at most.`);
  }
  if (PREFIX.test(subject)) {
    problems.push('Drop the "type(scope):" prefix: say what the commit does, as in "Fix the date filter".');
  }
  if (/[.]$/.test(subject.trim())) problems.push("End the subject without a period.");
  if (/^[a-z]/.test(subject)) problems.push("Start the subject with a capital letter.");
  if (second.trim()) problems.push("Leave a blank line between the subject and the body.");
  return problems;
};

module.exports = { problemsOf };

if (require.main === module) {
  const file = process.argv[2];
  if (!file) {
    console.error("usage: node scripts/check-commit-message.js <message file>");
    process.exit(2);
  }
  const problems = problemsOf(fs.readFileSync(file, "utf8"));
  if (problems.length) {
    console.error(
      ["Commit message refused (see CONTRIBUTING.md):", ...problems.map((p) => `  - ${p}`)].join("\n"),
    );
    process.exit(1);
  }
}
