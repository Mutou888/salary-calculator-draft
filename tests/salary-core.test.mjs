import test from "node:test";
import assert from "node:assert/strict";
import {
  HOLIDAYS_2026,
  buildDefaultMonth,
  calculateDateRange,
  calculateMonth,
  getDayPayMultiplier,
} from "../salary-core.js";

const settings = {
  baseSalary: 9500,
  contractDays: 26,
  defaultTemplate: "single",
};

test("2026 年共有 13 个法定节假日", () => {
  const statutoryDays = Object.values(HOLIDAYS_2026).filter(
    (holiday) => holiday.kind === "statutory",
  );

  assert.equal(statutoryDays.length, 13);
});

test("普通日上班为 1 倍，休息为 0 倍", () => {
  assert.equal(getDayPayMultiplier("2026-12-04", "work"), 1);
  assert.equal(getDayPayMultiplier("2026-12-04", "rest"), 0);
  assert.equal(getDayPayMultiplier("2026-12-04", "half"), 0.5);
});

test("国庆法定日休息为 1 倍，上班为 2 倍", () => {
  assert.equal(getDayPayMultiplier("2026-10-01", "rest"), 1);
  assert.equal(getDayPayMultiplier("2026-10-01", "work"), 2);
});

test("春节法定日上班为 3 倍，其他节假日调休上班为 1 倍", () => {
  assert.equal(getDayPayMultiplier("2026-02-16", "work"), 3);
  assert.equal(getDayPayMultiplier("2026-02-16", "half"), 2);
  assert.equal(getDayPayMultiplier("2026-10-01", "half"), 1.5);
  assert.equal(getDayPayMultiplier("2026-10-04", "work"), 1);
  assert.equal(getDayPayMultiplier("2026-10-04", "rest"), 0);
  assert.equal(getDayPayMultiplier("2026-10-10", "work"), 1);
});

test("自定义结算区间可以跨月汇总上班、半天和休息", () => {
  const statuses = {
    "2026-12-31": "half",
    "2027-01-01": "work",
    "2027-01-02": "rest",
  };
  const summary = calculateDateRange(
    "2026-12-31",
    "2027-01-02",
    (dateISO) => statuses[dateISO],
    { baseSalary: 2600, contractDays: 26, defaultTemplate: "single" },
    () => null,
  );

  assert.equal(summary.dailyRate, 100);
  assert.equal(summary.workDays, 1.5);
  assert.equal(summary.restDays, 1.5);
  assert.equal(summary.halfDays, 1);
  assert.equal(summary.totalPay, 150);
});

test("12 月单休排班计算为 27 个上班日、4 个休息日", () => {
  const summary = calculateMonth(
    2026,
    11,
    buildDefaultMonth(2026, 11, "single"),
    settings,
  );

  assert.equal(summary.workDays, 27);
  assert.equal(summary.restDays, 4);
  assert.equal(summary.paidDays.toFixed(2), "27.00");
  assert.equal(summary.totalPay.toFixed(2), "9865.38");
});

test("12 月 4 日改为休息后正好达到 26 天基准工资", () => {
  const statuses = buildDefaultMonth(2026, 11, "single");
  statuses["2026-12-04"] = "rest";

  const summary = calculateMonth(2026, 11, statuses, settings);

  assert.equal(summary.workDays, 26);
  assert.equal(summary.restDays, 5);
  assert.equal(summary.totalPay.toFixed(2), "9500.00");
});

test("10 月 1 日法定假日上班增加一个日薪的加班补贴", () => {
  const restingStatuses = buildDefaultMonth(2026, 9, "single");
  const workingStatuses = { ...restingStatuses, "2026-10-01": "work" };
  const restingSummary = calculateMonth(2026, 9, restingStatuses, settings);
  const workingSummary = calculateMonth(2026, 9, workingStatuses, settings);

  assert.equal(workingSummary.overtimeUnits, 1);
  assert.equal(
    (workingSummary.totalPay - restingSummary.totalPay).toFixed(2),
    (settings.baseSalary / settings.contractDays).toFixed(2),
  );
});
