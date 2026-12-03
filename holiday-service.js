import solarLunar from "./vendor/solarlunar.esm.js";

const SOURCE_BUILDERS = [
  (year) =>
    `https://cdn.jsdelivr.net/gh/NateScarlet/holiday-cn@master/${year}.json`,
  (year) =>
    `https://raw.githubusercontent.com/NateScarlet/holiday-cn/master/${year}.json`,
];

const statutoryCache = new Map();

export function buildHolidayMap(year, scheduleDays = []) {
  const statutory = getStatutoryDays(year);
  const map = { ...statutory };

  for (const day of scheduleDays) {
    if (!day?.date || statutory[day.date]) continue;

    if (day.isOffDay) {
      map[day.date] = Object.freeze({
        name: `${day.name}假期`,
        kind: "holidayRest",
      });
    } else {
      map[day.date] = Object.freeze({
        name: `${day.name}调休补班`,
        kind: "makeup",
      });
    }
  }

  return map;
}

export function getStatutoryDays(year) {
  if (statutoryCache.has(year)) return statutoryCache.get(year);

  const result = {};
  const add = (dateISO, name, workMultiplier) => {
    result[dateISO] = Object.freeze({ name, kind: "statutory", workMultiplier });
  };

  add(`${year}-01-01`, "元旦法定假日", 2);
  add(`${year}-05-01`, "劳动节法定假日", 2);
  add(`${year}-05-02`, "劳动节法定假日", 2);
  add(`${year}-10-01`, "国庆节法定假日", 2);
  add(`${year}-10-02`, "国庆节法定假日", 2);
  add(`${year}-10-03`, "国庆节法定假日", 2);

  const qingmingDay = getQingmingDay(year);
  add(formatISODate(year, 3, qingmingDay), "清明节法定假日", 2);

  const lunarDates = findLunarHolidays(year);
  const newYearEve = addDays(lunarDates.lunarNewYear, -1);
  for (const dateISO of [
    newYearEve,
    lunarDates.lunarNewYear,
    addDays(lunarDates.lunarNewYear, 1),
    addDays(lunarDates.lunarNewYear, 2),
  ]) {
    add(dateISO, "春节法定假日", 3);
  }
  add(lunarDates.dragonBoat, "端午节法定假日", 2);
  add(lunarDates.midAutumn, "中秋节法定假日", 2);

  statutoryCache.set(year, result);
  return result;
}

export async function fetchHolidaySchedule(year) {
  let lastError = null;

  for (const buildUrl of SOURCE_BUILDERS) {
    const controller = new AbortController();
    const timeout = globalThis.setTimeout(() => controller.abort(), 9000);

    try {
      const response = await fetch(buildUrl(year), {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const payload = await response.json();
      if (payload?.year !== year || !Array.isArray(payload?.days)) {
        throw new Error("节假日数据格式不正确");
      }

      return {
        year,
        days: payload.days,
        papers: Array.isArray(payload.papers) ? payload.papers : [],
        fetchedAt: new Date().toISOString(),
      };
    } catch (error) {
      lastError = error;
    } finally {
      globalThis.clearTimeout(timeout);
    }
  }

  throw lastError ?? new Error("节假日同步失败");
}

function findLunarHolidays(year) {
  const result = { lunarNewYear: null, dragonBoat: null, midAutumn: null };

  for (let month = 1; month <= 12; month += 1) {
    const days = new Date(year, month, 0).getDate();
    for (let day = 1; day <= days; day += 1) {
      const lunar = solarLunar.solar2lunar(year, month, day);
      if (typeof lunar === "number") continue;

      const dateISO = formatISODate(year, month - 1, day);
      if (lunar.lMonth === 1 && lunar.lDay === 1) result.lunarNewYear = dateISO;
      if (lunar.lMonth === 5 && lunar.lDay === 5) result.dragonBoat = dateISO;
      if (lunar.lMonth === 8 && lunar.lDay === 15) result.midAutumn = dateISO;
    }
  }

  if (!result.lunarNewYear || !result.dragonBoat || !result.midAutumn) {
    throw new Error(`${year} 年农历节日日期读取失败`);
  }

  return result;
}

function getQingmingDay(year) {
  const shortYear = year % 100;
  const constant = year >= 2000 && year <= 2099 ? 4.81 : 5.59;
  return Math.floor(shortYear * 0.2422 + constant) - Math.floor(shortYear / 4);
}

function addDays(dateISO, amount) {
  const [year, month, day] = dateISO.split("-").map(Number);
  return formatISODateFromDate(addDaysToDate(new Date(year, month - 1, day, 12), amount));
}

function addDaysToDate(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function formatISODate(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatISODateFromDate(date) {
  return formatISODate(date.getFullYear(), date.getMonth(), date.getDate());
}

