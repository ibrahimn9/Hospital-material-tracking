import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime, formatMonth } from "../dates";

describe("formatDate", () => {
  it("shows a day as dd/mm/yyyy", () => {
    expect(formatDate("2025-04-05T10:00:00")).toBe("05/04/2025");
  });

  it("reads a date without a time as the day it names", () => {
    expect(formatDate("1990-05-01")).toBe("01/05/1990");
  });

  it("shows a dash when there is no date", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDateTime(undefined)).toBe("—");
  });
});

describe("formatMonth", () => {
  it("names a month of the API in French", () => {
    expect(formatMonth("2025-04")).toBe("avr. 2025");
    expect(formatMonth("2024-12")).toBe("déc. 2024");
  });
});
