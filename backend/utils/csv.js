/**
 * One CSV field: quoted when it holds a separator, a quote or a line break.
 * A leading =, +, - or @ is prefixed with ' so a spreadsheet does not run
 * the cell as a formula.
 * @param {unknown} value
 * @returns {string}
 */
const field = (value) => {
  if (value === null || value === undefined) return "";
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/**
 * A CSV document for spreadsheets set to French: semicolons, CRLF line
 * ends, and a byte order mark so Excel reads the accents as UTF-8.
 * @param {string[]} header
 * @param {unknown[][]} rows
 * @returns {string}
 */
const toCsv = (header, rows) =>
  "\uFEFF" + [header, ...rows].map((row) => row.map(field).join(";")).join("\r\n") + "\r\n";

module.exports = { field, toCsv };
