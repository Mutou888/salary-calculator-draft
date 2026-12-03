import {
  DEFAULT_SETTINGS,
  HOLIDAYS_2026,
  TEMPLATE_LABELS,
  buildDefaultMonth,
  calculateDateRange,
  formatISODate,
  getDayPayMultiplier,
  getDaysInMonth,
  getHoliday,
  monthKey,
} from "./salary-core.js";
import { buildHolidayMap, fetchHolidaySchedule } from "./holiday-service.js";

const STORAGE_KEY = "salary-calculator-state-v3";
const LEGACY_STORAGE_KEY = "salary-calculator-state-v1";
const VAULTS_STORAGE_KEY = "salary-calculator-vaults-v2";
const DEPRECATED_VAULTS_STORAGE_KEY = "salary-calculator-vaults-v1";
const MIN_YEAR = 2000;
const MAX_YEAR = 2100;
const OFFICIAL_2026_URL =
  "https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm";
const WEEKDAY_LONG = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
const moneyFormatter = new Intl.NumberFormat("zh-CN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const elements = {
  salaryAmount: document.querySelector("#salaryAmount"),
  salaryPeriod: document.querySelector("#salaryPeriod"),
  salaryPeriodLabel: document.querySelector("#salaryPeriodLabel"),
  settlementBadge: document.querySelector("#settlementBadge"),
  dailyRate: document.querySelector("#dailyRate"),
  workDayCount: document.querySelector("#workDayCount"),
  restDayCount: document.querySelector("#restDayCount"),
  holidayDayCount: document.querySelector("#holidayDayCount"),
  paidDayCount: document.querySelector("#paidDayCount"),
  baseComparison: document.querySelector("#baseComparison"),
  progressFill: document.querySelector("#progressFill"),
  monthTitle: document.querySelector("#monthTitle"),
  calendarHeading: document.querySelector("#calendarHeading"),
  previousMonth: document.querySelector("#previousMonth"),
  nextMonth: document.querySelector("#nextMonth"),
  schedulePill: document.querySelector("#schedulePill"),
  todayButton: document.querySelector("#todayButton"),
  calendarGrid: document.querySelector("#calendarGrid"),
  detailTotal: document.querySelector("#detailTotal"),
  attendanceFormula: document.querySelector("#attendanceFormula"),
  attendancePay: document.querySelector("#attendancePay"),
  holidayRestFormula: document.querySelector("#holidayRestFormula"),
  holidayRestPay: document.querySelector("#holidayRestPay"),
  overtimeFormula: document.querySelector("#overtimeFormula"),
  overtimePay: document.querySelector("#overtimePay"),
  finalPay: document.querySelector("#finalPay"),
  dataStatus: document.querySelector("#dataStatus"),
  workerSwitcher: document.querySelector("#workerSwitcher"),
  workerAvatar: document.querySelector("#workerAvatar"),
  workerName: document.querySelector("#workerName"),
  workerPay: document.querySelector("#workerPay"),
  accessScreen: document.querySelector("#accessScreen"),
  accessForm: document.querySelector("#accessForm"),
  accessTitle: document.querySelector("#accessTitle"),
  accessCopy: document.querySelector("#accessCopy"),
  accessCode: document.querySelector("#accessCode"),
  accessConfirmWrap: document.querySelector("#accessConfirmWrap"),
  accessConfirm: document.querySelector("#accessConfirm"),
  accessError: document.querySelector("#accessError"),
  accessSubmit: document.querySelector("#accessSubmit"),
  accessSwitch: document.querySelector("#accessSwitch"),
  onboardingScreen: document.querySelector("#onboardingScreen"),
  appShell: document.querySelector("#appShell"),
  firstWorkerForm: document.querySelector("#firstWorkerForm"),
  firstWorkerName: document.querySelector("#firstWorkerName"),
  firstWorkerSalary: document.querySelector("#firstWorkerSalary"),
  firstWorkerDays: document.querySelector("#firstWorkerDays"),
  periodButton: document.querySelector("#periodButton"),
  periodSheet: document.querySelector("#periodSheet"),
  periodBackdrop: document.querySelector("#periodBackdrop"),
  periodClose: document.querySelector("#periodClose"),
  periodStartInput: document.querySelector("#periodStartInput"),
  periodEndInput: document.querySelector("#periodEndInput"),
  applyPeriodButton: document.querySelector("#applyPeriodButton"),
  naturalMonthButton: document.querySelector("#naturalMonthButton"),
  settingsButton: document.querySelector("#settingsButton"),
  saveRecordButton: document.querySelector("#saveRecordButton"),
  saveRecordLabel: document.querySelector("#saveRecordLabel"),
  exportButton: document.querySelector("#exportButton"),
  exportButtonLabel: document.querySelector("#exportButtonLabel"),
  lockStatus: document.querySelector("#lockStatus"),
  lockStatusText: document.querySelector("#lockStatusText"),
  unlockRecordButton: document.querySelector("#unlockRecordButton"),
  unlockSheet: document.querySelector("#unlockSheet"),
  unlockBackdrop: document.querySelector("#unlockBackdrop"),
  unlockClose: document.querySelector("#unlockClose"),
  unlockRangeText: document.querySelector("#unlockRangeText"),
  cancelUnlockButton: document.querySelector("#cancelUnlockButton"),
  confirmUnlockButton: document.querySelector("#confirmUnlockButton"),
  ruleHeading: document.querySelector("#ruleHeading"),
  ruleDescription: document.querySelector("#ruleDescription"),
  ruleSourceLink: document.querySelector("#ruleSourceLink"),
  ruleSourceLabel: document.querySelector("#ruleSourceLabel"),
  daySheet: document.querySelector("#daySheet"),
  daySheetBackdrop: document.querySelector("#daySheetBackdrop"),
  daySheetClose: document.querySelector("#daySheetClose"),
  daySheetKicker: document.querySelector("#daySheetKicker"),
  daySheetTitle: document.querySelector("#daySheetTitle"),
  dayRuleCard: document.querySelector("#dayRuleCard"),
  dayRuleBadge: document.querySelector("#dayRuleBadge"),
  dayRuleTitle: document.querySelector("#dayRuleTitle"),
  dayRuleDescription: document.querySelector("#dayRuleDescription"),
  dayMultiplier: document.querySelector("#dayMultiplier"),
  dayLockNotice: document.querySelector("#dayLockNotice"),
  chooseRest: document.querySelector("#chooseRest"),
  chooseHalf: document.querySelector("#chooseHalf"),
  chooseWork: document.querySelector("#chooseWork"),
  restOptionNote: document.querySelector("#restOptionNote"),
  halfOptionNote: document.querySelector("#halfOptionNote"),
  workOptionNote: document.querySelector("#workOptionNote"),
  workerSheet: document.querySelector("#workerSheet"),
  workerBackdrop: document.querySelector("#workerBackdrop"),
  workerClose: document.querySelector("#workerClose"),
  workerList: document.querySelector("#workerList"),
  showAddWorkerButton: document.querySelector("#showAddWorkerButton"),
  addWorkerForm: document.querySelector("#addWorkerForm"),
  newWorkerName: document.querySelector("#newWorkerName"),
  newWorkerSalary: document.querySelector("#newWorkerSalary"),
  newWorkerDays: document.querySelector("#newWorkerDays"),
  cancelAddWorker: document.querySelector("#cancelAddWorker"),
  monthSheet: document.querySelector("#monthSheet"),
  monthBackdrop: document.querySelector("#monthBackdrop"),
  monthClose: document.querySelector("#monthClose"),
  pickerYearLabel: document.querySelector("#pickerYearLabel"),
  previousPickerYear: document.querySelector("#previousPickerYear"),
  nextPickerYear: document.querySelector("#nextPickerYear"),
  monthGrid: document.querySelector("#monthGrid"),
  pickerTodayButton: document.querySelector("#pickerTodayButton"),
  settingsSheet: document.querySelector("#settingsSheet"),
  settingsBackdrop: document.querySelector("#settingsBackdrop"),
  settingsClose: document.querySelector("#settingsClose"),
  workerNameInput: document.querySelector("#workerNameInput"),
  baseSalaryInput: document.querySelector("#baseSalaryInput"),
  contractDaysInput: document.querySelector("#contractDaysInput"),
  templateControl: document.querySelector("#templateControl"),
  holidayDataYear: document.querySelector("#holidayDataYear"),
  holidayDataStatus: document.querySelector("#holidayDataStatus"),
  syncHolidayButton: document.querySelector("#syncHolidayButton"),
  resetMonthButton: document.querySelector("#resetMonthButton"),
  lockVaultButton: document.querySelector("#lockVaultButton"),
  deleteWorkerButton: document.querySelector("#deleteWorkerButton"),
  saveSettingsButton: document.querySelector("#saveSettingsButton"),
  exportSheet: document.querySelector("#exportSheet"),
  exportBackdrop: document.querySelector("#exportBackdrop"),
  exportClose: document.querySelector("#exportClose"),
  exportPreviewImage: document.querySelector("#exportPreviewImage"),
  downloadImageLink: document.querySelector("#downloadImageLink"),
  shareImageButton: document.querySelector("#shareImageButton"),
  toast: document.querySelector("#toast"),
  toastText: document.querySelector("#toastText"),
};

const now = new Date();
const todayISO = formatISODate(now.getFullYear(), now.getMonth(), now.getDate());
const holidayMapCache = new Map();
const holidayAttemptedYears = new Set();
const holidayLoadingYears = new Set();

let state = null;
let vaults = loadVaults();
let activeVaultId = null;
let activeVaultKey = null;
let accessMode = vaults.length > 0 ? "unlock" : "create";
let saveQueue = Promise.resolve();
let viewYear = clampYear(now.getFullYear());
let viewMonth = now.getMonth();
let pickerYear = viewYear;
let activeDateISO = null;
let lastFocusedElement = null;
let toastTimer = null;
let saveStatusTimer = null;
let exportData = null;
let exportBusy = false;

renderAccessScreen();
registerServiceWorker();

function createEmptyState() {
  return {
    version: 3,
    activeWorkerId: null,
    workers: [],
    holidayYears: {},
  };
}

function loadVaults() {
  try {
    const parsed = JSON.parse(localStorage.getItem(VAULTS_STORAGE_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (vault) =>
        vault?.id &&
        vault?.salt &&
        vault?.iv &&
        vault?.data &&
        typeof vault.data === "string",
    );
  } catch {
    return [];
  }
}

function renderAccessScreen() {
  elements.accessScreen.hidden = false;
  elements.onboardingScreen.hidden = true;
  elements.appShell.hidden = true;
  elements.accessError.hidden = true;
  elements.accessError.textContent = "";

  const isCreate = accessMode === "create";
  elements.accessTitle.textContent = isCreate ? "创建私人访问码" : "打开私人账本";
  elements.accessCopy.textContent = isCreate
    ? "访问码用于在本机加密保护你的阿姨和工资记录，不会上传服务器。请记住访问码，遗失后无法恢复。"
    : "输入你自己的访问码。没有访问码时不会显示任何阿姨或工资信息。";
  elements.accessConfirmWrap.hidden = !isCreate;
  elements.accessConfirm.required = isCreate;
  elements.accessSubmit.textContent = isCreate ? "创建私人账本" : "解锁账本";
  elements.accessSwitch.textContent = isCreate
    ? "已有账本，输入访问码"
    : "创建自己的新账本";
  elements.accessCode.value = "";
  elements.accessConfirm.value = "";
  elements.accessCode.autocomplete = isCreate ? "new-password" : "current-password";
  window.requestAnimationFrame(() => elements.accessCode.focus({ preventScroll: true }));
}

async function handleAccessSubmit(event) {
  event.preventDefault();
  const code = elements.accessCode.value.trim();
  elements.accessError.hidden = true;

  if (code.length < 4) {
    showAccessError("访问码至少需要 4 位");
    return;
  }

  if (accessMode === "create") {
    if (elements.accessConfirm.value.trim() !== code) {
      showAccessError("两次输入的访问码不一致");
      return;
    }
    await createPrivateVault(code);
  } else {
    await unlockPrivateVault(code);
  }
}

async function createPrivateVault(code) {
  elements.accessSubmit.disabled = true;
  elements.accessSubmit.textContent = "正在创建";

  try {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const key = await deriveVaultKey(code, salt);
    const initialState = createEmptyState();
    const encrypted = await encryptJson(initialState, key);
    const vault = {
      id: createId(),
      salt: bytesToBase64(salt),
      iv: encrypted.iv,
      data: encrypted.data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    vaults.push(vault);
    localStorage.setItem(VAULTS_STORAGE_KEY, JSON.stringify(vaults));
    localStorage.removeItem(DEPRECATED_VAULTS_STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    activeVaultId = vault.id;
    activeVaultKey = key;
    state = normalizeState(initialState);
    enterPrivateWorkspace();
  } catch {
    showAccessError("账本创建失败，请确认浏览器支持加密存储");
  } finally {
    elements.accessSubmit.disabled = false;
    elements.accessSubmit.textContent = "创建私人账本";
  }
}

async function unlockPrivateVault(code) {
  elements.accessSubmit.disabled = true;
  elements.accessSubmit.textContent = "正在解锁";

  try {
    for (const vault of vaults) {
      try {
        const key = await deriveVaultKey(code, base64ToBytes(vault.salt));
        const decrypted = await decryptJson(vault, key);
        activeVaultId = vault.id;
        activeVaultKey = key;
        state = normalizeState(decrypted);
        enterPrivateWorkspace();
        return;
      } catch {
        // Try the next local vault with the same access code.
      }
    }
    showAccessError("访问码不正确，没有打开任何账本");
  } finally {
    elements.accessSubmit.disabled = false;
    elements.accessSubmit.textContent = "解锁账本";
  }
}

function enterPrivateWorkspace() {
  elements.accessScreen.hidden = true;
  vaults = loadVaults();

  if (state.workers.length > 0) {
    elements.onboardingScreen.hidden = true;
    elements.appShell.hidden = false;
    ensureMonth(viewYear, viewMonth, getActiveWorker());
    render();
    saveState();
    ensureHolidayData(viewYear);
  } else {
    showOnboarding();
  }
}

function showAccessError(message) {
  elements.accessError.textContent = message;
  elements.accessError.hidden = false;
  elements.accessCode.focus({ preventScroll: true });
}

async function deriveVaultKey(code, salt) {
  const encoder = new TextEncoder();
  const material = await crypto.subtle.importKey(
    "raw",
    encoder.encode(code),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: 180000,
      hash: "SHA-256",
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

async function encryptJson(value, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(value));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);
  return {
    iv: bytesToBase64(iv),
    data: bytesToBase64(new Uint8Array(encrypted)),
  };
}

async function decryptJson(vault, key) {
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: base64ToBytes(vault.iv) },
    key,
    base64ToBytes(vault.data),
  );
  return JSON.parse(new TextDecoder().decode(decrypted));
}

function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function normalizeState(rawState) {
  if (!Array.isArray(rawState.workers) || rawState.workers.length === 0) {
    return {
      version: 3,
      activeWorkerId: null,
      workers: [],
      holidayYears: {},
    };
  }

  const workers = rawState.workers.map((worker) => normalizeWorker(worker));
  const activeWorkerId = workers.some((worker) => worker.id === rawState.activeWorkerId)
    ? rawState.activeWorkerId
    : workers[0].id;

  return {
    version: 3,
    activeWorkerId,
    workers,
    holidayYears:
      rawState.holidayYears && typeof rawState.holidayYears === "object"
        ? rawState.holidayYears
        : {},
  };
}

function normalizeWorker(rawWorker) {
  const worker = createWorker(
    rawWorker?.name || "阿姨",
    rawWorker?.settings || {},
    rawWorker?.months || {},
    rawWorker?.id,
    rawWorker?.payPeriod,
  );
  return worker;
}

function createWorker(
  name,
  settings = {},
  months = {},
  existingId = null,
  payPeriod = null,
) {
  const normalizedMonths = {};
  for (const [key, record] of Object.entries(months || {})) {
    normalizedMonths[key] = normalizeMonthRecord(record);
  }

  return {
    id: existingId || createId(),
    name: String(name || "阿姨").trim() || "阿姨",
    settings: {
      baseSalary: numberOr(settings.baseSalary, DEFAULT_SETTINGS.baseSalary),
      contractDays: numberOr(settings.contractDays, DEFAULT_SETTINGS.contractDays),
      defaultTemplate: TEMPLATE_LABELS[settings.defaultTemplate]
        ? settings.defaultTemplate
        : DEFAULT_SETTINGS.defaultTemplate,
    },
    months: normalizedMonths,
    payPeriod: normalizePayPeriod(payPeriod),
    createdAt: new Date().toISOString(),
  };
}

function normalizeMonthRecord(record) {
  if (record?.statuses && typeof record.statuses === "object") {
    return {
      statuses: { ...record.statuses },
      manualDates:
        record.manualDates && typeof record.manualDates === "object"
          ? { ...record.manualDates }
          : {},
      savedThrough: isISODate(record.savedThrough) ? record.savedThrough : null,
    };
  }

  return {
    statuses: record && typeof record === "object" ? { ...record } : {},
    manualDates: {},
    savedThrough: null,
  };
}

function saveState() {
  if (!state || !activeVaultId || !activeVaultKey) return saveQueue;

  const snapshot = JSON.parse(JSON.stringify(state));
  elements.dataStatus.textContent = "加密保存中";
  saveQueue = saveQueue
    .then(async () => {
      const encrypted = await encryptJson(snapshot, activeVaultKey);
      const index = vaults.findIndex((vault) => vault.id === activeVaultId);
      if (index < 0) throw new Error("Vault not found");
      vaults[index] = {
        ...vaults[index],
        iv: encrypted.iv,
        data: encrypted.data,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(VAULTS_STORAGE_KEY, JSON.stringify(vaults));
      elements.dataStatus.textContent = "已加密保存";
      clearTimeout(saveStatusTimer);
      saveStatusTimer = window.setTimeout(() => {
        elements.dataStatus.textContent = "已加密保存";
      }, 700);
    })
    .catch(() => {
      elements.dataStatus.textContent = "保存失败";
    });

  return saveQueue;
}

function getActiveWorker() {
  return (
    state.workers.find((worker) => worker.id === state.activeWorkerId) ||
    state.workers[0] ||
    null
  );
}

function showOnboarding() {
  elements.accessScreen.hidden = true;
  elements.appShell.hidden = true;
  elements.onboardingScreen.hidden = false;
  window.requestAnimationFrame(() => elements.firstWorkerName.focus({ preventScroll: true }));
}

function hideOnboarding() {
  elements.onboardingScreen.hidden = true;
  elements.appShell.hidden = false;
}

function normalizePayPeriod(payPeriod) {
  if (!payPeriod || !isISODate(payPeriod.start) || !isISODate(payPeriod.end)) {
    return null;
  }
  return {
    mode: payPeriod.mode === "custom" ? "custom" : "month",
    start: payPeriod.start,
    end: payPeriod.end,
  };
}

function ensureWorkerPayPeriod(worker, syncNaturalMonth = false) {
  if (!worker.payPeriod || worker.payPeriod.mode === "month") {
    if (!worker.payPeriod || syncNaturalMonth) {
      worker.payPeriod = {
        mode: "month",
        start: monthStartISOFor(viewYear, viewMonth),
        end: monthEndISO(viewYear, viewMonth),
      };
    }
  }
  return worker.payPeriod;
}

function calculatePeriodSummary(worker) {
  const period = ensureWorkerPayPeriod(worker);
  return calculateDateRange(
    period.start,
    period.end,
    (dateISO) => {
      const [year, month] = dateISO.split("-").map(Number);
      const record = ensureMonth(year, month - 1, worker);
      return record.statuses[dateISO];
    },
    worker.settings,
    (dateISO) => {
      const year = Number(dateISO.slice(0, 4));
      return getHoliday(dateISO, getHolidayMap(year));
    },
  );
}

function ensureMonth(year, monthIndex, worker = getActiveWorker()) {
  if (!worker) return null;
  const key = monthKey(year, monthIndex);
  if (!worker.months[key]) {
    worker.months[key] = {
      statuses: buildDefaultMonth(
        year,
        monthIndex,
        worker.settings.defaultTemplate,
        getHolidayMap(year),
      ),
      manualDates: {},
      savedThrough: null,
    };
    saveState();
  } else {
    const record = normalizeMonthRecord(worker.months[key]);
    const defaults = buildDefaultMonth(
      year,
      monthIndex,
      worker.settings.defaultTemplate,
      getHolidayMap(year),
    );
    for (const [dateISO, status] of Object.entries(defaults)) {
      if (!record.statuses[dateISO]) record.statuses[dateISO] = status;
    }
    worker.months[key] = record;
  }

  return worker.months[key];
}

function getCurrentRecord() {
  return ensureMonth(viewYear, viewMonth);
}

function render() {
  const worker = getActiveWorker();
  if (!worker) {
    showOnboarding();
    return;
  }
  const record = getCurrentRecord();
  const holidayMap = getHolidayMap(viewYear);
  ensureWorkerPayPeriod(worker);
  const summary = calculatePeriodSummary(worker);

  renderWorkerHeader(worker);
  renderMonthHeading(worker);
  renderPeriod(worker);
  renderSummary(summary, worker);
  renderCalendar(record, holidayMap);
  renderPayDetail(summary);
  renderSaveState(record);
  renderHolidayRule();
}

function renderWorkerHeader(worker) {
  const tone = getWorkerTone(worker.id);
  elements.workerAvatar.textContent = getInitial(worker.name);
  elements.workerAvatar.className = `worker-avatar tone-${tone}`;
  elements.workerName.textContent = worker.name;
  elements.workerPay.textContent =
    `¥${formatCompactMoney(worker.settings.baseSalary)} / ` +
    `${formatNumber(worker.settings.contractDays)} 天`;
}

function renderMonthHeading(worker) {
  const heading = `${viewYear}年${viewMonth + 1}月`;
  elements.monthTitle.textContent = heading;
  elements.schedulePill.textContent = `${TEMPLATE_LABELS[worker.settings.defaultTemplate]}排班`;
  document.title = `${worker.name} · ${heading} · 薪水计算器`;
}

function renderPeriod(worker) {
  const period = ensureWorkerPayPeriod(worker);
  const label = formatDateRange(period.start, period.end);
  elements.salaryPeriod.textContent = label;
  elements.salaryPeriodLabel.textContent = label;

  if (period.start > todayISO) {
    elements.settlementBadge.textContent = "预计薪资";
  } else if (period.end < todayISO) {
    elements.settlementBadge.textContent = "周期结算";
  } else {
    elements.settlementBadge.textContent = "实时结算";
  }
}

function renderSummary(summary, worker) {
  elements.salaryAmount.textContent = moneyFormatter.format(summary.totalPay);
  elements.dailyRate.textContent = `¥${moneyFormatter.format(summary.dailyRate)}`;
  elements.workDayCount.textContent = formatDayCount(summary.workDays);
  elements.restDayCount.textContent = formatDayCount(summary.restDays);
  elements.holidayDayCount.textContent = String(summary.statutoryDays);
  elements.paidDayCount.textContent = summary.paidDays.toFixed(2);

  const difference = summary.totalPay - worker.settings.baseSalary;
  if (Math.abs(difference) < 0.005) {
    elements.baseComparison.textContent = "达到基准";
  } else {
    elements.baseComparison.textContent =
      `${difference > 0 ? "多" : "少"} ¥${moneyFormatter.format(Math.abs(difference))}`;
  }

  const progress = worker.settings.contractDays
    ? Math.min((summary.paidDays / worker.settings.contractDays) * 100, 100)
    : 0;
  elements.progressFill.style.width = `${progress}%`;
}

function renderCalendar(record, holidayMap) {
  const fragment = document.createDocumentFragment();
  const totalDays = getDaysInMonth(viewYear, viewMonth);
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const leadingBlankDays = (firstWeekday + 6) % 7;

  for (let index = 0; index < leadingBlankDays; index += 1) {
    const spacer = document.createElement("span");
    spacer.className = "calendar-spacer";
    spacer.setAttribute("aria-hidden", "true");
    fragment.append(spacer);
  }

  for (let day = 1; day <= totalDays; day += 1) {
    const dateISO = formatISODate(viewYear, viewMonth, day);
    const storedStatus = record.statuses[dateISO];
    const status =
      storedStatus === "rest" || storedStatus === "half" ? storedStatus : "work";
    const holiday = getHoliday(dateISO, holidayMap);
    const locked = isDateLocked(record, dateISO);
    const button = document.createElement("button");
    const statusClass =
      status === "work" ? "is-work" : status === "half" ? "is-half" : "is-rest";
    const classes = ["day-cell", statusClass];

    if (holiday) classes.push(`is-${holiday.kind === "makeup" ? "makeup" : holiday.kind}`);
    if (dateISO === todayISO) classes.push("is-today");
    if (locked) classes.push("is-locked");

    button.type = "button";
    button.className = classes.join(" ");
    button.dataset.date = dateISO;
    button.setAttribute("aria-label", getDayAriaLabel(dateISO, status, holiday, locked));

    const dayNumber = document.createElement("span");
    dayNumber.className = "day-number";
    dayNumber.textContent = String(day);

    const dayState = document.createElement("span");
    dayState.className = "day-state";
    dayState.textContent =
      status === "work" ? "上班" : status === "half" ? "半天" : "休息";

    button.append(dayNumber, dayState);

    if (holiday) {
      const flag = document.createElement("span");
      flag.className = `day-flag ${holiday.kind}`;
      flag.textContent =
        holiday.kind === "statutory" ? "法" : holiday.kind === "holidayRest" ? "假" : "调";
      flag.setAttribute("aria-hidden", "true");
      button.append(flag);
    }

    if (locked) {
      const lock = document.createElement("span");
      lock.className = "day-lock";
      lock.textContent = "锁";
      lock.setAttribute("aria-hidden", "true");
      button.append(lock);
    }

    fragment.append(button);
  }

  elements.calendarGrid.replaceChildren(fragment);
}

function renderPayDetail(summary) {
  const dailyRate = summary.dailyRate;
  elements.detailTotal.textContent = `¥${moneyFormatter.format(summary.totalPay)}`;
  elements.attendanceFormula.textContent =
    `${formatDayCount(summary.workDays)} 天 × ¥${moneyFormatter.format(dailyRate)}`;
  elements.attendancePay.textContent = `¥${moneyFormatter.format(summary.attendanceBase)}`;
  elements.holidayRestFormula.textContent =
    `${formatDayCount(summary.paidHolidayDays)} 天 × ¥${moneyFormatter.format(dailyRate)}`;
  elements.holidayRestPay.textContent = `¥${moneyFormatter.format(summary.holidayRestPay)}`;
  elements.overtimeFormula.textContent = `${formatNumber(summary.overtimeUnits)} 个加班倍数`;
  elements.overtimePay.textContent = `¥${moneyFormatter.format(summary.overtimePremium)}`;
  elements.finalPay.textContent = `¥${moneyFormatter.format(summary.totalPay)}`;
}

function renderSaveState(record) {
  if (record.savedThrough) {
    elements.lockStatus.hidden = false;
    elements.lockStatusText.textContent =
      `已固定 ${formatMonthDay(monthStartISO())} - ${formatMonthDay(record.savedThrough)}`;
    const cutoff = getSaveCutoff();
    elements.saveRecordLabel.textContent =
      cutoff && record.savedThrough >= cutoff ? "已保存" : "继续保存";
  } else {
    elements.lockStatus.hidden = true;
    elements.saveRecordLabel.textContent = "保存记录";
  }
}

function renderHolidayRule() {
  const info = getHolidayInfo(viewYear);
  elements.ruleHeading.textContent = `${viewYear} 年节假日计薪`;
  elements.ruleSourceLink.href = info.paperUrl || "https://www.gov.cn/";
  elements.ruleSourceLabel.textContent = info.ready
    ? "查看国务院放假安排"
    : `同步 ${viewYear} 年国务院放假安排`;
  elements.holidayDataYear.textContent = `${viewYear} 年`;
  elements.holidayDataStatus.textContent = info.label;
  elements.syncHolidayButton.classList.toggle(
    "is-loading",
    holidayLoadingYears.has(viewYear),
  );
  elements.syncHolidayButton.disabled = holidayLoadingYears.has(viewYear);
}

function getDayAriaLabel(dateISO, status, holiday, locked) {
  const [, month, day] = dateISO.split("-").map(Number);
  const holidayText = holiday ? `，${holiday.name}` : "";
  const lockText = locked ? "，已锁定" : "";
  const statusText = status === "work" ? "上班" : status === "half" ? "半天" : "休息";
  return `${month}月${day}日，${statusText}${holidayText}${lockText}`;
}

function getHolidayMap(year) {
  if (holidayMapCache.has(year)) return holidayMapCache.get(year);

  let map;
  if (year === 2026 && !state.holidayYears[year]) {
    map = HOLIDAYS_2026;
  } else {
    const cached = state.holidayYears[year];
    map = buildHolidayMap(year, cached?.days || []);
  }

  holidayMapCache.set(year, map);
  return map;
}

function getHolidayInfo(year) {
  const cached = state.holidayYears[year];
  if (cached?.days?.length) {
    return {
      ready: true,
      label: "国务院通知 · 已同步",
      paperUrl: cached.papers?.[0] || "https://www.gov.cn/",
    };
  }

  if (year === 2026) {
    return {
      ready: true,
      label: "国务院通知 · 已内置",
      paperUrl: OFFICIAL_2026_URL,
    };
  }

  if (holidayLoadingYears.has(year)) {
    return {
      ready: false,
      label: "正在读取国务院通知",
      paperUrl: "https://www.gov.cn/",
    };
  }

  return {
    ready: false,
    label: "仅预置法定日期 · 待同步通知",
    paperUrl: "https://www.gov.cn/",
  };
}

async function ensureHolidayData(year) {
  if (year === 2026 || state.holidayYears[year]?.days?.length) return;
  if (holidayAttemptedYears.has(year) || holidayLoadingYears.has(year)) return;
  holidayAttemptedYears.add(year);
  await syncHolidayYear(year, false);
}

async function syncHolidayYear(year, showFeedback = true) {
  if (holidayLoadingYears.has(year)) return;
  holidayLoadingYears.add(year);
  renderHolidayRule();

  try {
    const schedule = await fetchHolidaySchedule(year);
    state.holidayYears[year] = schedule;
    holidayMapCache.delete(year);
    saveState();
    refreshHolidayDefaults(year);
    render();
    showToast(`${year} 年节假日已同步`);
  } catch {
    if (showFeedback) {
      showToast(`${year} 年通知暂不可用，已保留法定日期`);
    }
    renderHolidayRule();
  } finally {
    holidayLoadingYears.delete(year);
    renderHolidayRule();
  }
}

function refreshHolidayDefaults(year) {
  const holidayMap = getHolidayMap(year);

  for (const worker of state.workers) {
    for (const [key, rawRecord] of Object.entries(worker.months)) {
      if (!key.startsWith(`${year}-`)) continue;
      const [, month] = key.split("-").map(Number);
      const record = normalizeMonthRecord(rawRecord);
      const defaults = buildDefaultMonth(
        year,
        month - 1,
        worker.settings.defaultTemplate,
        holidayMap,
      );

      for (const [dateISO, status] of Object.entries(defaults)) {
        if (isDateLocked(record, dateISO) || record.manualDates[dateISO]) continue;
        record.statuses[dateISO] = status;
      }
      worker.months[key] = record;
    }
  }
}

function openDaySheet(dateISO) {
  activeDateISO = dateISO;
  const record = getCurrentRecord();
  const status = record.statuses[dateISO];
  const holiday = getHoliday(dateISO, getHolidayMap(viewYear));
  const [year, month, day] = dateISO.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const locked = isDateLocked(record, dateISO);

  elements.daySheetKicker.textContent =
    `${WEEKDAY_LONG[date.getDay()]}${dateISO === todayISO ? " · 今天" : ""}`;
  elements.daySheetTitle.textContent = `${month}月${day}日`;
  renderDayRule(dateISO, status, holiday);
  updateDaySelection(status, holiday);
  elements.dayLockNotice.hidden = !locked;
  elements.chooseRest.disabled = locked;
  elements.chooseHalf.disabled = locked;
  elements.chooseWork.disabled = locked;
  openSheet(elements.daySheet, elements.daySheetBackdrop);
}

function renderDayRule(dateISO, status, holiday) {
  const multiplier = getDayPayMultiplier(dateISO, status, getHolidayMap(viewYear));
  let badge = "普通日";
  let title = "普通日期";
  let description =
    status === "work"
      ? "上班计 1 倍日薪"
      : status === "half"
        ? "半天按 0.5 倍日薪"
        : "休息不计薪";

  elements.dayRuleCard.className = "day-rule-card";

  if (holiday?.kind === "statutory") {
    badge = "法定";
    title = holiday.name;
    description =
      status === "work"
        ? `法定节假日上班，计 ${holiday.workMultiplier} 倍日薪`
        : status === "half"
          ? `法定节假日半天，计 ${multiplier} 倍日薪`
          : "法定节假日休息，照常计 1 倍日薪";
    elements.dayRuleCard.classList.add("is-statutory");
  } else if (holiday?.kind === "holidayRest") {
    badge = "假期";
    title = holiday.name;
    description =
      status === "work"
        ? "节假日调休上班，计 1 倍日薪"
        : status === "half"
          ? "节假日调休半天，计 0.5 倍日薪"
          : "节假日调休休息，不计薪";
    elements.dayRuleCard.classList.add("is-holiday-rest");
  } else if (holiday?.kind === "makeup") {
    badge = "补班";
    title = holiday.name;
    description =
      status === "work"
        ? "调休补班，计 1 倍日薪"
        : status === "half"
          ? "调休补班半天，计 0.5 倍日薪"
          : "调休补班休息，不计薪";
    elements.dayRuleCard.classList.add("is-makeup");
  }

  elements.dayRuleBadge.textContent = badge;
  elements.dayRuleTitle.textContent = title;
  elements.dayRuleDescription.textContent = description;
  elements.dayMultiplier.textContent = `${multiplier}×`;
}

function updateDaySelection(status, holiday) {
  const isRest = status === "rest";
  const isHalf = status === "half";
  elements.chooseRest.setAttribute("aria-checked", String(isRest));
  elements.chooseHalf.setAttribute("aria-checked", String(isHalf));
  elements.chooseWork.setAttribute("aria-checked", String(!isRest && !isHalf));
  elements.restOptionNote.textContent = holiday?.kind === "statutory" ? "照常计薪" : "不计薪";
  const halfMultiplier = getDayPayMultiplier(
    activeDateISO,
    "half",
    getHolidayMap(viewYear),
  );
  elements.halfOptionNote.textContent = `${formatDayCount(halfMultiplier)} 倍日薪`;
  elements.workOptionNote.textContent =
    holiday?.kind === "statutory" ? `${holiday.workMultiplier} 倍日薪` : "1 倍日薪";
}

function chooseDayStatus(status) {
  if (!activeDateISO) return;
  const record = getCurrentRecord();
  if (isDateLocked(record, activeDateISO)) {
    showToast("这天已经保存固定");
    return;
  }

  record.statuses[activeDateISO] = status;
  record.manualDates[activeDateISO] = true;
  saveState();
  closeDaySheet();
  render();
  showToast(
    status === "work" ? "已记为上班" : status === "half" ? "已记为半天" : "已记为休息",
  );
  navigator.vibrate?.(8);
}

function saveCurrentMonth() {
  const cutoff = getSaveCutoff();
  if (!cutoff) {
    showToast("未来月份暂时不能固定记录");
    return;
  }

  const record = getCurrentRecord();
  record.savedThrough =
    record.savedThrough && record.savedThrough > cutoff ? record.savedThrough : cutoff;
  saveState();
  render();
  showToast(`已固定至 ${formatMonthDay(cutoff)}`);
}

function openUnlockSheet() {
  const record = getCurrentRecord();
  if (!record.savedThrough) return;
  elements.unlockRangeText.textContent =
    `${formatMonthDay(monthStartISO())} - ${formatMonthDay(record.savedThrough)}`;
  openSheet(elements.unlockSheet, elements.unlockBackdrop);
}

function confirmUnlockMonth() {
  const record = getCurrentRecord();
  record.savedThrough = null;
  saveState();
  closeUnlockSheet();
  render();
  showToast("已解锁，修改后请重新保存");
}

function getSaveCutoff() {
  const currentMonthKey = monthKey(now.getFullYear(), now.getMonth());
  const currentViewKey = monthKey(viewYear, viewMonth);
  if (currentViewKey > currentMonthKey) return null;
  if (currentViewKey < currentMonthKey) return monthEndISO(viewYear, viewMonth);
  return todayISO;
}

function isDateLocked(record, dateISO) {
  return Boolean(record.savedThrough && dateISO <= record.savedThrough);
}

function openWorkerSheet() {
  renderWorkerList();
  elements.addWorkerForm.hidden = true;
  elements.showAddWorkerButton.hidden = false;
  openSheet(elements.workerSheet, elements.workerBackdrop);
}

function renderWorkerList() {
  const fragment = document.createDocumentFragment();

  state.workers.forEach((worker) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className =
      `worker-list-item${worker.id === state.activeWorkerId ? " is-active" : ""}`;
    button.dataset.workerId = worker.id;

    const avatar = document.createElement("span");
    avatar.className = `worker-avatar tone-${getWorkerTone(worker.id)}`;
    avatar.textContent = getInitial(worker.name);

    const copy = document.createElement("span");
    copy.className = "worker-list-copy";
    const name = document.createElement("strong");
    name.textContent = worker.name;
    const pay = document.createElement("small");
    pay.textContent =
      `¥${formatCompactMoney(worker.settings.baseSalary)} / ` +
      `${formatNumber(worker.settings.contractDays)} 天`;
    copy.append(name, pay);

    button.append(avatar, copy);
    if (worker.id === state.activeWorkerId) {
      const mark = document.createElement("span");
      mark.className = "worker-active-mark";
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("class", "icon");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", "#icon-check");
      icon.append(use);
      mark.append(icon);
      button.append(mark);
    }

    fragment.append(button);
  });

  elements.workerList.replaceChildren(fragment);
}

function selectWorker(workerId) {
  if (!state.workers.some((worker) => worker.id === workerId)) return;
  state.activeWorkerId = workerId;
  ensureWorkerPayPeriod(getActiveWorker(), true);
  ensureMonth(viewYear, viewMonth);
  saveState();
  closeWorkerSheet();
  render();
  ensureHolidayData(viewYear);
}

function addWorker(event) {
  event.preventDefault();
  const name = elements.newWorkerName.value.trim();
  const salary = Number(elements.newWorkerSalary.value);
  const days = Number(elements.newWorkerDays.value);

  if (!name) {
    showToast("请填写阿姨称呼");
    elements.newWorkerName.focus();
    return;
  }
  if (!Number.isFinite(salary) || salary < 0) {
    showToast("请输入有效的月薪");
    elements.newWorkerSalary.focus();
    return;
  }
  if (!Number.isFinite(days) || days <= 0 || days > 31) {
    showToast("基准天数应为 1 至 31 天");
    elements.newWorkerDays.focus();
    return;
  }

  const worker = createWorker(name, {
    baseSalary: salary,
    contractDays: days,
    defaultTemplate: "single",
  }, {}, null, {
    mode: "month",
    start: monthStartISOFor(viewYear, viewMonth),
    end: monthEndISO(viewYear, viewMonth),
  });
  state.workers.push(worker);
  state.activeWorkerId = worker.id;
  ensureMonth(viewYear, viewMonth, worker);
  saveState();
  elements.addWorkerForm.reset();
  elements.newWorkerSalary.value = "9500";
  elements.newWorkerDays.value = "26";
  closeWorkerSheet();
  render();
  showToast(`已添加 ${worker.name}`);
}

function createFirstWorker(event) {
  event.preventDefault();
  const name = elements.firstWorkerName.value.trim();
  const salary = Number(elements.firstWorkerSalary.value);
  const days = Number(elements.firstWorkerDays.value);

  if (!name) {
    showToast("请填写阿姨称呼");
    elements.firstWorkerName.focus();
    return;
  }
  if (!Number.isFinite(salary) || salary < 0) {
    showToast("请输入有效的月薪");
    elements.firstWorkerSalary.focus();
    return;
  }
  if (!Number.isFinite(days) || days <= 0 || days > 31) {
    showToast("基准天数应为 1 至 31 天");
    elements.firstWorkerDays.focus();
    return;
  }

  const worker = createWorker(name, {
    baseSalary: salary,
    contractDays: days,
    defaultTemplate: "single",
  }, {}, null, {
    mode: "month",
    start: monthStartISOFor(viewYear, viewMonth),
    end: monthEndISO(viewYear, viewMonth),
  });
  state.workers = [worker];
  state.activeWorkerId = worker.id;
  ensureMonth(viewYear, viewMonth, worker);
  saveState();
  hideOnboarding();
  render();
  ensureHolidayData(viewYear);
  showToast("私人账本已创建");
}

function openPeriodSheet() {
  const worker = getActiveWorker();
  if (!worker) return;
  const period = ensureWorkerPayPeriod(worker);
  elements.periodStartInput.value = period.start;
  elements.periodEndInput.value = period.end;
  openSheet(elements.periodSheet, elements.periodBackdrop);
}

function applyCustomPeriod() {
  const worker = getActiveWorker();
  if (!worker) return;
  const start = elements.periodStartInput.value;
  const end = elements.periodEndInput.value;

  if (!isISODate(start) || !isISODate(end)) {
    showToast("请选择完整的起止日期");
    return;
  }
  if (Number(start.slice(0, 4)) < MIN_YEAR || Number(end.slice(0, 4)) > MAX_YEAR) {
    showToast("结算日期需在 2000 至 2100 年之间");
    return;
  }
  if (end < start) {
    showToast("结束日期不能早于开始日期");
    elements.periodEndInput.focus();
    return;
  }

  worker.payPeriod = { mode: "custom", start, end };
  ensurePeriodMonths(worker, start, end);
  saveState();
  closePeriodSheet();
  render();
  ensureHolidayData(Number(start.slice(0, 4)));
  ensureHolidayData(Number(end.slice(0, 4)));
  showToast("结算周期已更新");
}

function useNaturalMonth() {
  const worker = getActiveWorker();
  if (!worker) return;
  worker.payPeriod = {
    mode: "month",
    start: monthStartISOFor(viewYear, viewMonth),
    end: monthEndISO(viewYear, viewMonth),
  };
  saveState();
  closePeriodSheet();
  render();
  showToast("已恢复当前自然月");
}

function ensurePeriodMonths(worker, start, end) {
  const [startYear, startMonth] = start.split("-").map(Number);
  const [endYear, endMonth] = end.split("-").map(Number);
  let year = startYear;
  let month = startMonth - 1;

  while (year < endYear || (year === endYear && month <= endMonth - 1)) {
    ensureMonth(year, month, worker);
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }
}

function openSettings() {
  const worker = getActiveWorker();
  elements.workerNameInput.value = worker.name;
  elements.baseSalaryInput.value = String(worker.settings.baseSalary);
  elements.contractDaysInput.value = String(worker.settings.contractDays);
  updateTemplateControl();
  renderHolidayRule();
  openSheet(elements.settingsSheet, elements.settingsBackdrop);
}

function updateTemplateControl() {
  const worker = getActiveWorker();
  elements.templateControl.querySelectorAll("[data-template]").forEach((button) => {
    button.classList.toggle(
      "is-active",
      button.dataset.template === worker.settings.defaultTemplate,
    );
  });
}

function applyTemplate(template) {
  const worker = getActiveWorker();
  const record = getCurrentRecord();
  const defaults = buildDefaultMonth(
    viewYear,
    viewMonth,
    template,
    getHolidayMap(viewYear),
  );

  worker.settings.defaultTemplate = template;
  for (const [dateISO, status] of Object.entries(defaults)) {
    if (isDateLocked(record, dateISO)) continue;
    record.statuses[dateISO] = status;
    delete record.manualDates[dateISO];
  }

  saveState();
  updateTemplateControl();
  render();
  showToast(`已应用${TEMPLATE_LABELS[template]}排班`);
}

function saveSettings() {
  const worker = getActiveWorker();
  const name = elements.workerNameInput.value.trim();
  const baseSalary = Number(elements.baseSalaryInput.value);
  const contractDays = Number(elements.contractDaysInput.value);

  if (!name) {
    showToast("请填写阿姨称呼");
    elements.workerNameInput.focus();
    return;
  }
  if (!Number.isFinite(baseSalary) || baseSalary < 0) {
    showToast("请输入有效的月薪");
    elements.baseSalaryInput.focus();
    return;
  }
  if (!Number.isFinite(contractDays) || contractDays <= 0 || contractDays > 31) {
    showToast("基准天数应为 1 至 31 天");
    elements.contractDaysInput.focus();
    return;
  }

  worker.name = name;
  worker.settings.baseSalary = Math.round(baseSalary * 100) / 100;
  worker.settings.contractDays = Math.round(contractDays * 100) / 100;
  saveState();
  render();
  closeSettings();
  showToast("阿姨设置已保存");
}

function resetCurrentMonth() {
  const worker = getActiveWorker();
  const record = getCurrentRecord();
  const defaults = buildDefaultMonth(
    viewYear,
    viewMonth,
    worker.settings.defaultTemplate,
    getHolidayMap(viewYear),
  );

  for (const [dateISO, status] of Object.entries(defaults)) {
    if (isDateLocked(record, dateISO)) continue;
    record.statuses[dateISO] = status;
    delete record.manualDates[dateISO];
  }

  saveState();
  render();
  showToast("已恢复未锁定排班");
}

function deleteCurrentWorker() {
  if (state.workers.length === 1) {
    showToast("至少保留一位阿姨");
    return;
  }

  const worker = getActiveWorker();
  if (!window.confirm(`确定删除 ${worker.name} 及其全部记录吗？`)) return;

  state.workers = state.workers.filter((item) => item.id !== worker.id);
  state.activeWorkerId = state.workers[0].id;
  ensureMonth(viewYear, viewMonth);
  saveState();
  closeSettings();
  render();
  showToast(`${worker.name} 已删除`);
}

function openMonthPicker() {
  pickerYear = viewYear;
  renderMonthPicker();
  openSheet(elements.monthSheet, elements.monthBackdrop);
}

function renderMonthPicker() {
  elements.pickerYearLabel.textContent = String(pickerYear);
  elements.previousPickerYear.disabled = pickerYear <= MIN_YEAR;
  elements.nextPickerYear.disabled = pickerYear >= MAX_YEAR;

  const fragment = document.createDocumentFragment();
  for (let month = 0; month < 12; month += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${month + 1} 月`;
    button.dataset.month = String(month);
    if (pickerYear === viewYear && month === viewMonth) button.classList.add("is-active");
    if (pickerYear === now.getFullYear() && month === now.getMonth()) {
      button.classList.add("is-today");
    }
    fragment.append(button);
  }
  elements.monthGrid.replaceChildren(fragment);
}

function selectMonth(monthIndex) {
  setView(pickerYear, monthIndex);
  closeMonthPicker();
}

function setView(year, monthIndex) {
  viewYear = clampYear(year);
  viewMonth = Math.max(0, Math.min(11, monthIndex));
  const worker = getActiveWorker();
  if (worker?.payPeriod?.mode !== "custom") {
    ensureWorkerPayPeriod(worker, true);
  }
  ensureMonth(viewYear, viewMonth);
  saveState();
  render();
  ensureHolidayData(viewYear);
}

function changeMonth(direction) {
  let year = viewYear;
  let month = viewMonth + direction;
  if (month < 0) {
    year -= 1;
    month = 11;
  } else if (month > 11) {
    year += 1;
    month = 0;
  }
  if (year < MIN_YEAR || year > MAX_YEAR) return;
  setView(year, month);
}

function goToToday() {
  setView(now.getFullYear(), now.getMonth());
  document
    .querySelector(`[data-date="${todayISO}"]`)
    ?.scrollIntoView({ behavior: "smooth", block: "center" });
}

function changePickerYear(direction) {
  pickerYear = clampYear(pickerYear + direction);
  renderMonthPicker();
}

async function generateLongImage() {
  if (exportBusy) return;
  if (typeof window.html2canvas !== "function") {
    showToast("长图组件未加载");
    return;
  }

  exportBusy = true;
  elements.exportButton.disabled = true;
  elements.exportButtonLabel.textContent = "生成中";
  const previousScrollY = window.scrollY;
  document.body.classList.add("is-exporting");

  try {
    window.scrollTo(0, 0);
    await document.fonts?.ready;
    await new Promise((resolve) =>
      window.requestAnimationFrame(() => window.requestAnimationFrame(resolve)),
    );

    const target = document.querySelector(".app-shell");
    const canvas = await window.html2canvas(target, {
      backgroundColor: "#f3efed",
      scale: 2,
      useCORS: true,
      logging: false,
      scrollX: 0,
      scrollY: 0,
      windowWidth: document.documentElement.clientWidth,
    });
    const blob = await canvasToBlob(canvas);
    const filename =
      `薪水计算器_${sanitizeFilename(getActiveWorker().name)}_` +
      `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}.png`;

    if (exportData?.url) URL.revokeObjectURL(exportData.url);
    exportData = { blob, filename, url: URL.createObjectURL(blob) };
    elements.exportPreviewImage.src = exportData.url;
    elements.downloadImageLink.href = exportData.url;
    elements.downloadImageLink.download = exportData.filename;
    openSheet(elements.exportSheet, elements.exportBackdrop);
  } catch {
    showToast("长图生成失败，请稍后重试");
  } finally {
    document.body.classList.remove("is-exporting");
    window.scrollTo(0, previousScrollY);
    exportBusy = false;
    elements.exportButton.disabled = false;
    elements.exportButtonLabel.textContent = "长图下载";
  }
}

async function saveImageToAlbum() {
  if (!exportData?.blob) return;

  if (isNativeApp()) {
    await shareImageNatively();
    return;
  }

  const file = new File([exportData.blob], exportData.filename, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "本期工资记录" });
      showToast("长图已生成");
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
  }

  elements.downloadImageLink.click();
  showToast("长图已开始下载");
}

async function shareImageNatively() {
  const plugins = window.Capacitor?.Plugins;
  const filesystem = plugins?.Filesystem;
  const share = plugins?.Share;

  if (!filesystem || !share) {
    showToast("系统分享组件未加载");
    return;
  }

  try {
    const base64 = await blobToBase64(exportData.blob);
    await filesystem.writeFile({
      path: exportData.filename,
      data: base64,
      directory: "CACHE",
      recursive: true,
    });
    const { uri } = await filesystem.getUri({
      path: exportData.filename,
      directory: "CACHE",
    });
    await share.share({
      title: "本期工资记录",
      text: "薪水计算器工资长图",
      url: uri,
      files: [uri],
      dialogTitle: "保存或分享工资长图",
    });
  } catch (error) {
    if (error?.message?.toLowerCase().includes("cancel")) return;
    showToast("分享失败，请稍后重试");
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function isNativeApp() {
  return Boolean(window.Capacitor?.isNativePlatform?.());
}

function openSheet(sheet, backdrop) {
  if (!sheet.hidden) return;
  closeAllSheets(false);
  lastFocusedElement = document.activeElement;
  elements.toast.classList.remove("is-visible");
  clearTimeout(toastTimer);
  backdrop.hidden = false;
  sheet.hidden = false;
  document.body.classList.add("sheet-open");

  window.requestAnimationFrame(() => {
    const focusTarget =
      sheet.querySelector('[aria-checked="true"]') ||
      sheet.querySelector("button:not([disabled])");
    focusTarget?.focus({ preventScroll: true });
  });
}

function closeSheet(sheet, backdrop) {
  sheet.hidden = true;
  backdrop.hidden = true;
  document.body.classList.remove("sheet-open");
  lastFocusedElement?.focus?.({ preventScroll: true });
}

function closeAllSheets(restoreFocus = true) {
  for (const [sheet, backdrop] of [
    [elements.daySheet, elements.daySheetBackdrop],
    [elements.unlockSheet, elements.unlockBackdrop],
    [elements.periodSheet, elements.periodBackdrop],
    [elements.workerSheet, elements.workerBackdrop],
    [elements.monthSheet, elements.monthBackdrop],
    [elements.settingsSheet, elements.settingsBackdrop],
    [elements.exportSheet, elements.exportBackdrop],
  ]) {
    sheet.hidden = true;
    backdrop.hidden = true;
  }
  document.body.classList.remove("sheet-open");
  if (restoreFocus) lastFocusedElement?.focus?.({ preventScroll: true });
}

function closeDaySheet() {
  activeDateISO = null;
  closeSheet(elements.daySheet, elements.daySheetBackdrop);
}

function closeUnlockSheet() {
  closeSheet(elements.unlockSheet, elements.unlockBackdrop);
}

function closeWorkerSheet() {
  closeSheet(elements.workerSheet, elements.workerBackdrop);
}

function closeMonthPicker() {
  closeSheet(elements.monthSheet, elements.monthBackdrop);
}

function closePeriodSheet() {
  closeSheet(elements.periodSheet, elements.periodBackdrop);
}

function closeSettings() {
  closeSheet(elements.settingsSheet, elements.settingsBackdrop);
}

function closeExportSheet() {
  closeSheet(elements.exportSheet, elements.exportBackdrop);
}

async function lockCurrentVault() {
  await saveState();
  closeAllSheets(false);
  state = null;
  activeVaultId = null;
  activeVaultKey = null;
  vaults = loadVaults();
  accessMode = vaults.length > 0 ? "unlock" : "create";
  renderAccessScreen();
}

function showToast(message) {
  elements.toastText.textContent = message;
  elements.toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    elements.toast.classList.remove("is-visible");
  }, 1900);
}

function registerServiceWorker() {
  if (
    isNativeApp() ||
    !("serviceWorker" in navigator) ||
    location.protocol === "file:"
  ) {
    return;
  }
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Canvas export failed"));
    }, "image/png");
  });
}

function createId() {
  return crypto.randomUUID?.() || `worker-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getWorkerTone(workerId) {
  const index = state.workers.findIndex((worker) => worker.id === workerId);
  return Math.max(0, index) % 6;
}

function getInitial(name) {
  return Array.from(name.trim())[0] || "阿";
}

function formatCompactMoney(value) {
  return Number(value).toLocaleString("zh-CN", { maximumFractionDigits: 2 });
}

function formatNumber(value) {
  return Number.isInteger(Number(value)) ? String(value) : Number(value).toFixed(2);
}

function formatMonthDay(dateISO) {
  const [, month, day] = dateISO.split("-").map(Number);
  return `${month}月${day}日`;
}

function formatDateRange(startISO, endISO) {
  const [startYear, startMonth, startDay] = startISO.split("-").map(Number);
  const [endYear, endMonth, endDay] = endISO.split("-").map(Number);

  if (startYear === endYear && startMonth === endMonth) {
    return `${startMonth}月${startDay}日 - ${endMonth}月${endDay}日`;
  }
  if (startYear === endYear) {
    return `${startMonth}月${startDay}日 - ${endMonth}月${endDay}日`;
  }
  return (
    `${startYear}年${startMonth}月${startDay}日 - ` +
    `${endYear}年${endMonth}月${endDay}日`
  );
}

function formatDayCount(value) {
  return Number(value).toLocaleString("zh-CN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
}

function monthStartISO() {
  return monthStartISOFor(viewYear, viewMonth);
}

function monthStartISOFor(year, monthIndex) {
  return formatISODate(year, monthIndex, 1);
}

function monthEndISO(year, monthIndex) {
  return formatISODate(year, monthIndex, getDaysInMonth(year, monthIndex));
}

function isISODate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function numberOr(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function clampYear(year) {
  return Math.max(MIN_YEAR, Math.min(MAX_YEAR, year));
}

function sanitizeFilename(value) {
  return value.replace(/[\\/:*?"<>|]/g, "_").slice(0, 24) || "阿姨";
}

elements.calendarGrid.addEventListener("click", (event) => {
  const dayCell = event.target.closest("[data-date]");
  if (!dayCell) return;
  openDaySheet(dayCell.dataset.date);
});

elements.accessForm.addEventListener("submit", handleAccessSubmit);
elements.accessSwitch.addEventListener("click", () => {
  accessMode = accessMode === "create" ? "unlock" : "create";
  renderAccessScreen();
});

elements.previousMonth.addEventListener("click", () => changeMonth(-1));
elements.nextMonth.addEventListener("click", () => changeMonth(1));
elements.calendarHeading.addEventListener("click", openMonthPicker);
elements.todayButton.addEventListener("click", goToToday);
elements.daySheetClose.addEventListener("click", closeDaySheet);
elements.daySheetBackdrop.addEventListener("click", closeDaySheet);
elements.unlockRecordButton.addEventListener("click", openUnlockSheet);
elements.unlockClose.addEventListener("click", closeUnlockSheet);
elements.unlockBackdrop.addEventListener("click", closeUnlockSheet);
elements.cancelUnlockButton.addEventListener("click", closeUnlockSheet);
elements.confirmUnlockButton.addEventListener("click", confirmUnlockMonth);
elements.chooseRest.addEventListener("click", () => chooseDayStatus("rest"));
elements.chooseHalf.addEventListener("click", () => chooseDayStatus("half"));
elements.chooseWork.addEventListener("click", () => chooseDayStatus("work"));
elements.saveRecordButton.addEventListener("click", saveCurrentMonth);
elements.exportButton.addEventListener("click", generateLongImage);
elements.firstWorkerForm.addEventListener("submit", createFirstWorker);

elements.periodButton.addEventListener("click", openPeriodSheet);
elements.periodClose.addEventListener("click", closePeriodSheet);
elements.periodBackdrop.addEventListener("click", closePeriodSheet);
elements.applyPeriodButton.addEventListener("click", applyCustomPeriod);
elements.naturalMonthButton.addEventListener("click", useNaturalMonth);

elements.workerSwitcher.addEventListener("click", openWorkerSheet);
elements.workerClose.addEventListener("click", closeWorkerSheet);
elements.workerBackdrop.addEventListener("click", closeWorkerSheet);
elements.workerList.addEventListener("click", (event) => {
  const item = event.target.closest("[data-worker-id]");
  if (item) selectWorker(item.dataset.workerId);
});
elements.showAddWorkerButton.addEventListener("click", () => {
  elements.showAddWorkerButton.hidden = true;
  elements.addWorkerForm.hidden = false;
  elements.newWorkerName.focus();
});
elements.cancelAddWorker.addEventListener("click", () => {
  elements.addWorkerForm.hidden = true;
  elements.showAddWorkerButton.hidden = false;
});
elements.addWorkerForm.addEventListener("submit", addWorker);

elements.monthClose.addEventListener("click", closeMonthPicker);
elements.monthBackdrop.addEventListener("click", closeMonthPicker);
elements.previousPickerYear.addEventListener("click", () => changePickerYear(-1));
elements.nextPickerYear.addEventListener("click", () => changePickerYear(1));
elements.monthGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-month]");
  if (button) selectMonth(Number(button.dataset.month));
});
elements.pickerTodayButton.addEventListener("click", () => {
  pickerYear = clampYear(now.getFullYear());
  setView(pickerYear, now.getMonth());
  closeMonthPicker();
});

elements.settingsButton.addEventListener("click", openSettings);
elements.settingsClose.addEventListener("click", closeSettings);
elements.settingsBackdrop.addEventListener("click", closeSettings);
elements.saveSettingsButton.addEventListener("click", saveSettings);
elements.resetMonthButton.addEventListener("click", resetCurrentMonth);
elements.lockVaultButton.addEventListener("click", lockCurrentVault);
elements.deleteWorkerButton.addEventListener("click", deleteCurrentWorker);
elements.syncHolidayButton.addEventListener("click", () => syncHolidayYear(viewYear, true));

elements.templateControl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-template]");
  if (!button) return;
  applyTemplate(button.dataset.template);
});

elements.exportClose.addEventListener("click", closeExportSheet);
elements.exportBackdrop.addEventListener("click", closeExportSheet);
elements.shareImageButton.addEventListener("click", saveImageToAlbum);
elements.downloadImageLink.addEventListener("click", (event) => {
  if (!isNativeApp()) return;
  event.preventDefault();
  saveImageToAlbum();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeAllSheets();
});

window.addEventListener("storage", (event) => {
  if (event.key === VAULTS_STORAGE_KEY) vaults = loadVaults();
});
