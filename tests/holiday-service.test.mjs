import test from "node:test";
import assert from "node:assert/strict";
import { buildHolidayMap, getStatutoryDays } from "../holiday-service.js";
import { calculateMonth, getDayPayMultiplier } from "../salary-core.js";

test("2027 年法定日期包含春节、端午、中秋和国庆", () => {
  const statutory = getStatutoryDays(2027);

  assert.deepEqual(
    ["2027-02-05", "2027-02-06", "2027-02-07", "2027-02-08"].map(
      (date) => statutory[date]?.workMultiplier,
    ),
    [3, 3, 3, 3],
  );
  assert.equal(statutory["2027-06-09"].name, "端午节法定假日");
  assert.equal(statutory["2027-09-15"].name, "中秋节法定假日");
  assert.equal(statutory["2027-10-01"].workMultiplier, 2);
});

test("国务院通知中的非春节假期和补班日按普通日薪计算", () => {
  const map = buildHolidayMap(2027, [
    { name: "春节", date: "2027-02-09", isOffDay: true },
    { name: "春节", date: "2027-02-14", isOffDay: false },
    { name: "国庆节", date: "2027-10-04", isOffDay: true },
    { name: "国庆节", date: "2027-10-09", isOffDay: false },
  ]);

  assert.equal(getDayPayMultiplier("2027-02-09", "work", map), 1);
  assert.equal(getDayPayMultiplier("2027-02-14", "work", map), 1);
  assert.equal(getDayPayMultiplier("2027-10-04", "work", map), 1);
  assert.equal(getDayPayMultiplier("2027-10-09", "work", map), 1);
  assert.equal(getDayPayMultiplier("2027-02-05", "work", map), 3);
});

test("自定义月薪和基准天数会生成对应日薪", () => {
  const statuses = {};
  for (let day = 1; day <= 24; day += 1) {
    statuses[`2026-06-${String(day).padStart(2, "0")}`] = "work";
  }
  for (let day = 25; day <= 30; day += 1) {
    statuses[`2026-06-${String(day).padStart(2, "0")}`] = "rest";
  }

  const summary = calculateMonth(2026, 5, statuses, {
    baseSalary: 8500,
    contractDays: 24,
    defaultTemplate: "single",
  }, {});

  assert.equal(summary.dailyRate.toFixed(2), "354.17");
  assert.equal(summary.totalPay.toFixed(2), "8500.00");
});
