// "Calendar" tab: month grid with markers, monthly totals and the entries of the selected day.

import { fmtDateParts, fmtNumber, t, weekdayShortNames } from "./i18n.js";
import { icon } from "./icons.js";
import { state } from "./state.js";
import { buildTaskRow, taskDateISO } from "./tasks.js";
import { renderList } from "./ui.js";
import { $, dateFromISO, esc, fmtDur, fmtMin, isoOf, todayISO } from "./util.js";
import { buildEntryRow, newEntryOn } from "./worktime.js";
import { computeWorktimeStats, entrySortKey, hasError, homeOfficeQuota, isCounted, workListContext } from "./worktime-calc.js";

const calGrid = $("calGrid");
const calWeekdays = $("calWeekdays");
const calLabel = $("calLabel");
const calDayDetail = $("calDayDetail");
const calMonthSummary = $("calMonthSummary");
const calQuota = $("calQuota");

export function initCalendarState() {
  const now = new Date();
  state.cal.year = now.getFullYear();
  state.cal.month = now.getMonth();
  state.cal.selectedISO = todayISO();
}

export function renderCalendar() {
  const { year, month } = state.cal;
  calLabel.textContent = fmtDateParts(new Date(year, month, 1), { month: "long", year: "numeric" });
  calWeekdays.innerHTML = weekdayShortNames().map((l) => `<div class="cal-weekday">${esc(l)}</div>`).join("");

  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const taskDates = new Set(state.tasks.map(taskDateISO));
  const workDates = new Set(state.work.map((e) => e.date));
  const absenceDates = new Set(state.absences.map((a) => a.date));
  const ctx = workListContext(state.work, state.absences);
  const errorDates = new Set(state.work.filter((e) => hasError(e, ctx.overlaps)).map((e) => e.date));
  const todayIso = todayISO();

  let html = "<div></div>".repeat(startOffset);
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const iso = isoOf(date);
    const classes = ["cal-cell"];
    if (iso === todayIso) classes.push("today");
    if (iso === state.cal.selectedISO) classes.push("selected");
    const label = fmtDateParts(date, { weekday: "long", day: "numeric", month: "long" });
    html += `<button type="button" class="${classes.join(" ")}" data-date="${iso}" aria-label="${esc(label)}">
      <span class="cal-num">${day}</span>
      <span class="cal-dots">
        ${taskDates.has(iso) ? '<span class="dot task"></span>' : ""}
        ${workDates.has(iso) ? '<span class="dot work"></span>' : ""}
        ${errorDates.has(iso) ? '<span class="dot error"></span>' : ""}
        ${absenceDates.has(iso) ? '<span class="dot absence"></span>' : ""}
      </span>
    </button>`;
  }
  calGrid.innerHTML = html;
  calGrid.querySelectorAll("[data-date]").forEach((cell) => {
    cell.addEventListener("click", () => {
      state.cal.selectedISO = cell.dataset.date;
      renderCalendar();
    });
  });

  renderMonthSummary(ctx);
  renderDayDetail(ctx);
}

// Totals of the displayed month; open and overlapping work time is left out like in the weekly total
function renderMonthSummary(ctx) {
  const monthPrefix = isoOf(new Date(state.cal.year, state.cal.month, 1)).slice(0, 8);
  const workMin = state.work
    .filter((e) => e.date.startsWith(monthPrefix) && isCounted(e, ctx.overlaps))
    .reduce((sum, e) => sum + computeWorktimeStats(e, ctx).netMin, 0);
  const tasks = state.tasks.filter((e) => taskDateISO(e).startsWith(monthPrefix));
  const taskMin = tasks.reduce((sum, e) => sum + e.durationMin, 0);
  // A half vacation day counts as half an absence day; holidays on days off are no absence from work
  const absenceDays = state.absences
    .filter((a) => a.date.startsWith(monthPrefix) && state.settings.workDays.includes(dateFromISO(a.date).getDay()))
    .reduce((sum, a) => sum + (a.type === "vacationHalf" ? 0.5 : 1), 0);
  const absenceText = t(absenceDays === 1 ? "calendar.absenceDay" : "calendar.absenceDays", { count: fmtNumber(absenceDays) });
  calMonthSummary.innerHTML = `
    <span><span class="dot work"></span>${esc(t("common.worktime"))} <strong>${fmtMin(workMin)}</strong></span>
    <span><span class="dot task"></span>${esc(t("calendar.tasks"))} <strong>${tasks.length} · ${fmtDur(taskMin)}</strong></span>
    ${absenceDays ? `<span><span class="dot absence"></span>${esc(t("calendar.absence"))} <strong>${esc(absenceText)}</strong></span>` : ""}`;
  renderQuota(homeOfficeQuota(state.work, ctx, monthPrefix));
}

// Home office quota of the displayed month: share, bar with a mark at the limit, and what is missing or left
function renderQuota(quota) {
  calQuota.hidden = !quota;
  if (!quota) return;
  const { quotaPercent, quotaKind, quotaBasis } = state.settings;
  const amount = (n) => (quotaBasis === "hours" ? fmtMin(n) : t(n === 1 ? "calendar.absenceDay" : "calendar.absenceDays", { count: fmtNumber(n) }));
  const share = fmtNumber(Math.round(quota.percent * 10) / 10);
  const value = t(quotaKind === "max" ? "quota.ofMax" : "quota.ofMin", { share, limit: quotaPercent });
  const rest = quota.amount ? t(`quota.${quota.missing}${quota.ok ? "Possible" : "Needed"}`, { amount: amount(quota.amount) }) : "";
  calQuota.innerHTML = `
    <div class="quota-head"><span>${icon("home")}${esc(t("quota.title"))}</span><strong class="${quota.ok ? "ok" : "warn"}">${esc(value)}</strong></div>
    <div class="quota-bar" aria-hidden="true"><span class="quota-share" style="width: ${quota.percent}%"></span><span class="quota-limit" style="left: ${quotaPercent}%"></span></div>
    <div class="quota-foot"><span>${esc(t("quota.split", { home: amount(quota.home), office: amount(quota.office) }))}</span><span>${esc(rest)}</span></div>`;
}

// Entries of the selected day: work time and absences first, then tasks
function renderDayDetail(ctx) {
  const selected = state.cal.selectedISO;
  calDayDetail.innerHTML = "";
  if (!selected) return;

  const dayTasks = state.tasks.filter((e) => taskDateISO(e) === selected).sort((a, b) => a.startMs - b.startMs);
  const dayWork = [...state.work, ...state.absences]
    .filter((e) => e.date === selected)
    .sort((a, b) => entrySortKey(a).localeCompare(entrySortKey(b)));
  const title = fmtDateParts(dateFromISO(selected), { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });

  calDayDetail.insertAdjacentHTML("beforeend", `<div class="section-label"><span>${esc(title)}</span></div>`);
  const container = document.createElement("div");
  // Tasks have no "date" field, work time and absences do
  const buildRow = (e) => ("date" in e ? buildEntryRow(e, ctx) : buildTaskRow(e));
  renderList(container, [...dayWork, ...dayTasks], buildRow, t("calendar.empty"));
  // An empty day gets a shortcut to the work time tab with this date already filled in
  if (!dayWork.length && !dayTasks.length) {
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "action-row accent add-entry";
    addBtn.innerHTML = `${icon("plus")}<span>${esc(t("calendar.addEntry"))}</span>`;
    addBtn.addEventListener("click", () => newEntryOn(selected));
    container.querySelector(".list-group").appendChild(addBtn);
  }
  calDayDetail.appendChild(container);
}

$("calPrevBtn").addEventListener("click", () => {
  state.cal.month--;
  if (state.cal.month < 0) {
    state.cal.month = 11;
    state.cal.year--;
  }
  renderCalendar();
});

$("calNextBtn").addEventListener("click", () => {
  state.cal.month++;
  if (state.cal.month > 11) {
    state.cal.month = 0;
    state.cal.year++;
  }
  renderCalendar();
});
