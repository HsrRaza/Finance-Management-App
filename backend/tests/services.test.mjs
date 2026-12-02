import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { calculatePeriodTrend } = require("../dist/services/dashboard.service.js");
const { buildWorkbookBuffer } = require("../dist/utils/excel.js");
const { addIncomeSchema } = require("../dist/validators/income.validator.js");
const { addExpenseSchema } = require("../dist/validators/expense.validator.js");
const { transactionFilterSchema } = require("../dist/validators/transaction.validator.js");
const XLSX = require("xlsx");

describe("Dashboard trend calculation", () => {
  it("returns 0 when both current and previous are 0", () => {
    assert.equal(calculatePeriodTrend(0, 0), 0);
  });

  it("returns 100 when previous is 0 and current is positive", () => {
    assert.equal(calculatePeriodTrend(500, 0), 100);
  });

  it("computes percentage change accurately", () => {
    assert.equal(calculatePeriodTrend(150, 100), 50);
    assert.equal(calculatePeriodTrend(75, 100), -25);
  });
});

describe("Excel workbook builder", () => {
  it("produces a valid readable XLSX buffer", () => {
    const buffer = buildWorkbookBuffer(
      [{ Source: "Salary", Amount: 5000, Date: "2026-01-01" }],
      "Income"
    );
    assert.ok(Buffer.isBuffer(buffer));
    const wb = XLSX.read(buffer, { type: "buffer" });
    assert.deepEqual(wb.SheetNames, ["Income"]);
    const rows = XLSX.utils.sheet_to_json(wb.Sheets.Income);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].Source, "Salary");
    assert.equal(rows[0].Amount, 5000);
  });
});

describe("Zod validators", () => {
  it("validates income payloads", () => {
    const parsed = addIncomeSchema.parse({ source: "Salary", amount: 1200, category: "Salary" });
    assert.equal(parsed.source, "Salary");
    assert.throws(() => addIncomeSchema.parse({ source: "", amount: -10 }));
  });

  it("validates expense payloads", () => {
    const parsed = addExpenseSchema.parse({ category: "Food", amount: 25.5, title: "Lunch" });
    assert.equal(parsed.title, "Lunch");
    assert.throws(() => addExpenseSchema.parse({ category: "Food", amount: 0 }));
  });

  it("transforms transaction pagination query params", () => {
    const parsed = transactionFilterSchema.parse({ page: "2", limit: "20", type: "expense" });
    assert.equal(parsed.page, 2);
    assert.equal(parsed.limit, 20);
    assert.equal(parsed.type, "expense");
  });
});
