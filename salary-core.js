export const DEFAULT_SETTINGS = Object.freeze({
  baseSalary: 9500,
  contractDays: 26,
  defaultTemplate: "single",
});

export const TEMPLATE_LABELS = Object.freeze({
  single: "单休",
  double: "双休",
  everyday: "每天上班",
});

const HOLIDAY_DEFINITIONS = [
  { name: "元旦", kind: "statutory", workMultiplier: 2, dates: ["2026-01-01"] },
  { name: "元旦假期", kind: "holidayRest", dates: ["2026-01-02", "2026-01-03"] },
  { name: "元旦调休补班", kind: "makeup", dates: ["2026-01-04"] },
  {
    name: "春节法定假日",
    kind: "statutory",
    workMultiplier: 3,
    dates: ["2026-02-16", "2026-02-17", "2026-02-18", "2026-02-19"],
  },
  {
    name: "春节假期",
    kind: "holidayRest",
    dates: [
      "2026-02-15",
      "2026-02-20",
      "2026-02-21",
      "2026-02-22",
      "2026-02-23",
    ],
  },
  { name: "春节调休补班", kind: "makeup", dates: ["2026-02-14", "2026-02-28"] },
  {
    name: "清明节法定假日",
    kind: "statutory",
    workMultiplier: 2,
    dates: ["2026-04-05"],
  },
  { name: "清明节假期", kind: "holidayRest", dates: ["2026-04-04", "2026-04-06"] },
  {
    name: "劳动节法定假日",
    kind: "statutory",
    workMultiplier: 2,
    dates: ["2026-05-01", "2026-05-02"],
  },
  {
    name: "劳动节假期",
    kind: "holidayRest",
    dates: ["2026-05-03", "2026-05-04", "2026-05-05"],
  },
  { name: "劳动节调休补班", kind: "makeup", dates: ["2026-05-09"] },
  {
    name: "端午节法定假日",
    kind: "statutory",
    workMultiplier: 2,
    dates: ["2026-06-19"],
  },
  { name: "端午节假期", kind: "holidayRest", dates: ["2026-06-20", "2026-06-21"] },
  {
    name: "中秋节法定假日",
    kind: "statutory",
    workMultiplier: 2,
    dates: ["2026-09-25"],
  },
  { name: "中秋节假期", kind: "holidayRest", dates: ["2026-09-26", "2026-09-27"] },
  { name: "国庆节调休补班", kind: "makeup", dates: ["2026-09-20"] },
  {
    name: "国庆节法定假日",
    kind: "statutory",
    workMultiplier: 2,
    dates: ["2026-10-01", "2026-10-02", "2026-10-03"],
  },
  {
    name: "国庆节假期",
    kind: "holidayRest",
    dates: [
      "2026-10-04",
      "2026-10-05",
      "2026-10-06",
      "2026-10-07",
    ],
  },
  { name: "国庆节调休补班", kind: "makeup", dates: ["2026-10-10"] },
];

export const HOLIDAYS_2026 = Object.freeze(
  HOLIDAY_DEFINITIONS.flatMap(({ name, kind, workMultiplier, dates }) =>
    dates.map((date) => [date, Object.freeze({ name, kind, workMultiplier })]),
  ).reduce((holidays, [date, value]) => {
    holidays[date] = value;
    return holidays;
  }, {}),
);

export function formatISODate(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function monthKey(year, monthIndex) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
}

export function getDaysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function getHoliday(dateISO, holidayMap = HOLIDAYS_2026) {
  return holidayMap[dateISO] ?? null;
}

export function getDayPayMultiplier(dateISO, status, holidayMap = HOLIDAYS_2026) {
  const holiday = getHoliday(dateISO, holidayMap);
  const workMultiplier =
    holiday?.kind === "statutory" ? holiday.workMultiplier : 1;
  const restMultiplier = holiday?.kind === "statutory" ? 1 : 0;

  if (status === "half") {
    return (workMultiplier + restMultiplier) / 2;
  }

  return status === "rest" ? restMultiplier : workMultiplier;
}

export function buildDefaultMonth(
  year,
  monthIndex,
  template = "single",
  holidayMap = HOLIDAYS_2026,
) {
  const statuses = {};
  const totalDays = getDaysInMonth(year, monthIndex);

  for (let day = 1; day <= totalDays; day += 1) {
    const dateISO = formatISODate(year, monthIndex, day);
    const holiday = getHoliday(dateISO, holidayMap);
    const weekday = new Date(year, monthIndex, day).getDay();

    if (template === "everyday") {
      statuses[dateISO] = "work";
    } else if (holiday?.kind === "statutory" || holiday?.kind === "holidayRest") {
      statuses[dateISO] = "rest";
    } else if (holiday?.kind === "makeup") {
      statuses[dateISO] = "work";
    } else if (template === "double") {
      statuses[dateISO] = weekday === 0 || weekday === 6 ? "rest" : "work";
    } else {
      statuses[dateISO] = weekday === 0 ? "rest" : "work";
    }
  }

  return statuses;
}

export function calculateMonth(
  year,
  monthIndex,
  statuses,
  settings = DEFAULT_SETTINGS,
  holidayMap = HOLIDAYS_2026,
) {
  return calculateDateRange(
    formatISODate(year, monthIndex, 1),
    formatISODate(year, monthIndex, getDaysInMonth(year, monthIndex)),
    (dateISO) => statuses[dateISO],
    settings,
    (dateISO) => getHoliday(dateISO, holidayMap),
  );
}

export function calculateDateRange(
  startISO,
  endISO,
  statusResolver,
  settings = DEFAULT_SETTINGS,
  holidayResolver = (dateISO) => getHoliday(dateISO),
) {
  const baseSalary = Number(settings.baseSalary) || 0;
  const contractDays = Number(settings.contractDays) || 0;
  const dailyRate = contractDays > 0 ? baseSalary / contractDays : 0;

  const summary = {
    workDays: 0,
    restDays: 0,
    halfDays: 0,
    statutoryDays: 0,
    paidHolidayDays: 0,
    attendanceBase: 0,
    holidayRestPay: 0,
    overtimePremium: 0,
    overtimeUnits: 0,
    paidDays: 0,
    totalPay: 0,
    dailyRate,
    startISO,
    endISO,
  };

  let cursor = parseISODate(startISO);
  const end = parseISODate(endISO);

  while (cursor <= end) {
    const dateISO = formatISODate(
      cursor.getFullYear(),
      cursor.getMonth(),
      cursor.getDate(),
    );
    const resolvedStatus = statusResolver(dateISO);
    const status =
      resolvedStatus === "rest" || resolvedStatus === "half"
        ? resolvedStatus
        : "work";
    const holiday = holidayResolver(dateISO);
    const workMultiplier =
      holiday?.kind === "statutory" ? holiday.workMultiplier : 1;
    const restMultiplier = holiday?.kind === "statutory" ? 1 : 0;
    const workFraction = status === "work" ? 1 : status === "half" ? 0.5 : 0;
    const restFraction = status === "rest" ? 1 : status === "half" ? 0.5 : 0;

    summary.workDays += workFraction;
    summary.restDays += restFraction;
    summary.halfDays += status === "half" ? 1 : 0;
    summary.statutoryDays += holiday?.kind === "statutory" ? 1 : 0;
    summary.attendanceBase += dailyRate * workFraction;
    summary.holidayRestPay += dailyRate * restFraction * restMultiplier;
    summary.paidHolidayDays += restFraction * restMultiplier;
    summary.overtimeUnits += workFraction * (workMultiplier - 1);
    summary.overtimePremium +=
      dailyRate * workFraction * (workMultiplier - 1);

    cursor.setDate(cursor.getDate() + 1);
  }

  summary.totalPay =
    summary.attendanceBase + summary.holidayRestPay + summary.overtimePremium;
  summary.paidDays = dailyRate > 0 ? summary.totalPay / dailyRate : 0;

  return summary;
}

function parseISODate(dateISO) {
  const [year, month, day] = dateISO.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}
