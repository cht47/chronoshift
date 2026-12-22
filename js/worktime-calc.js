// Work time calculations: duration and breaks of an entry, daily target, overlaps and the overtime account.
// All durations are in minutes. Entries with an open end are not counted anywhere until the end is entered.

import { state } from "./state.js";
import { combineDateTime, dateFromISO, nextDayISO, todayISO } from "./util.js";

// An end time at or before the start time is on the next day (night shift). The next day is a real
// calendar date instead of "+24 hours", so nights with a daylight saving time change count correctly.
export function worktimeRange(entry) {
  const endDay = entry.end <= entry.start ? nextDayISO(entry.date) : entry.date;
  return { startMs: combineDateTime(entry.date, entry.start), endMs: combineDateTime(endDay, entry.end) };
}

// Manual break as timestamps, or null for an automatic break. A break time before the work start
// belongs to the next day (break after midnight in a night shift).
export function worktimeBreakRange(entry) {
  if (!entry.breakStart || !entry.breakEnd) return null;
  const startDay = entry.breakStart < entry.start ? nextDayISO(entry.date) : entry.date;
  const endDay = entry.breakEnd <= entry.breakStart ? nextDayISO(startDay) : startDay;
  return { startMs: combineDateTime(startDay, entry.breakStart), endMs: combineDateTime(endDay, entry.breakEnd) };
}

// A rule applies to more than its hours (from 6:01, not at exactly 6:00), then with its full minutes.
// All matching rules add up.
function autoBreakMin(grossMin) {
  const { autoBreakEnabled, breakRules } = state.settings;
  if (!autoBreakEnabled) return 0;
  return breakRules.reduce((sum, r) => (grossMin > r.hours * 60 ? sum + (Number(r.minutes) || 0) : sum), 0);
}

// More than 6 hours of work in one piece always need a break of their own (§ 4 ArbZG)
const LONG_BLOCK_MIN = 6 * 60;

// Automatic breaks of days with several entries, e.g. office in the morning and home office in the afternoon.
// The rules apply once to all work time of the day. An entry of more than 6 hours keeps its own break; for the
// rest, the time between the entries is already a break, so only what is still missing is deducted, from the
// longest entry. A break entered by hand replaces the automatic one. On-call jobs never have an automatic
// break and do not affect the breaks of other entries.
// Days on which no entry has a kind (saved before 1.1.10) are left out and keep their break per entry, so older
// totals do not change. Returns a Map of entry ID -> minutes.
function dayBreaks(work, overlaps) {
  const breaks = new Map();
  const days = new Map();
  for (const e of work) {
    if (e.workType === "onCall") breaks.set(e.id, 0);
    else if (isCounted(e, overlaps)) {
      const { startMs, endMs } = worktimeRange(e);
      if (!days.has(e.date)) days.set(e.date, []);
      days.get(e.date).push({ entry: e, startMs, endMs, min: Math.round((endMs - startMs) / 60000), manual: !!worktimeBreakRange(e) });
    }
  }
  for (const items of days.values()) {
    if (items.length < 2 || !items.some((item) => item.entry.workType)) continue;
    items.sort((a, b) => a.startMs - b.startMs);
    for (const { entry, min, manual } of items) breaks.set(entry.id, !manual && min > LONG_BLOCK_MIN ? autoBreakMin(min) : 0);
    if (items.some((item) => item.manual)) continue;

    const workMin = items.reduce((sum, item) => sum + item.min, 0);
    const own = items.reduce((sum, item) => sum + breaks.get(item.entry.id), 0);
    const gaps = Math.round((items.at(-1).endMs - items[0].startMs) / 60000) - workMin;
    const missing = autoBreakMin(workMin) - own - gaps;
    const longest = items.reduce((a, b) => (b.min > a.min ? b : a)).entry.id;
    if (missing > 0) breaks.set(longest, breaks.get(longest) + missing);
  }
  return breaks;
}

// What the totals need to know about all work time together: { overlaps: Set of IDs, breaks: see dayBreaks }
export function workContext(work) {
  const overlaps = overlappingWorkIds(work);
  return { overlaps, breaks: dayBreaks(work, overlaps) };
}

// { breakMin, breakManual, netMin } of a work time entry; ctx: result of workContext or workListContext
export function computeWorktimeStats(entry, ctx) {
  const { startMs, endMs } = worktimeRange(entry);
  const grossMin = Math.round((endMs - startMs) / 60000);
  const manualBreak = worktimeBreakRange(entry);
  const breakManual = !!manualBreak;
  const breakMin = breakManual ? Math.round((manualBreak.endMs - manualBreak.startMs) / 60000) : (ctx.breaks.get(entry.id) ?? autoBreakMin(grossMin));
  return { breakMin, breakManual, netMin: Math.max(0, grossMin - breakMin) };
}

// IDs of entries that overlap an entry starting earlier (e.g. entered twice by mistake).
// They are not counted in any total, so no time is counted twice.
function overlappingWorkIds(entries) {
  const ids = new Set();
  let countedEnd = -Infinity;
  const ranges = entries.filter((e) => !isOpen(e)).map((e) => ({ id: e.id, ...worktimeRange(e) }));
  ranges.sort((a, b) => a.startMs - b.startMs || a.id - b.id);
  for (const r of ranges) {
    if (r.startMs < countedEnd) ids.add(r.id);
    else countedEnd = r.endMs;
  }
  return ids;
}

// Weekly hours spread evenly across the selected work days
export function dailyTargetMin() {
  const { weeklyHours, workDays } = state.settings;
  return Math.round((weeklyHours * 60) / workDays.length);
}

// Days that are not work days have no target, so work on them counts entirely as overtime
function dayTargetMin(iso) {
  return state.settings.workDays.includes(dateFromISO(iso).getDay()) ? dailyTargetMin() : 0;
}

// An absence credits the daily target of its day, a half vacation day half of it
export function absenceCreditMin(absence) {
  const target = dayTargetMin(absence.date);
  return absence.type === "vacationHalf" ? Math.round(target / 2) : target;
}

// Absences have a "type", work time entries do not
export const isAbsence = (entry) => "type" in entry;

// Work time saved without an end, because the end is not known yet
export const isOpen = (entry) => !isAbsence(entry) && !entry.end;

// Open and overlapping entries are left out of all totals
export const isCounted = (entry, overlaps) => !isOpen(entry) && !overlaps.has(entry.id);

// Shown in red and marked in the calendar
export const hasError = (entry, overlaps) => isOpen(entry) || (!isAbsence(entry) && overlaps.has(entry.id));

// Sort key for lists that mix work time and absences; absences come first on their day
export function entrySortKey(entry) {
  return isAbsence(entry) ? entry.date : entry.date + entry.start;
}

// Overlaps and the difference to the daily target for a list of work time and absences.
// The difference covers the whole day and belongs to its last counted entry.
// Returns { overlaps, breaks, dayDiffs: Map of entry -> minutes }, see workContext.
export function workListContext(work, absences) {
  const ctx = workContext(work);
  const items = [
    ...absences.map((a) => ({ entry: a, min: absenceCreditMin(a) })),
    ...work.filter((e) => isCounted(e, ctx.overlaps)).map((e) => ({ entry: e, min: computeWorktimeStats(e, ctx).netMin })),
  ].sort((a, b) => entrySortKey(a.entry).localeCompare(entrySortKey(b.entry)));
  const lastOfDay = new Map();
  const sumOfDay = new Map();
  for (const { entry, min } of items) {
    lastOfDay.set(entry.date, entry);
    sumOfDay.set(entry.date, (sumOfDay.get(entry.date) || 0) + min);
  }
  const dayDiffs = new Map();
  for (const [date, entry] of lastOfDay) dayDiffs.set(entry, sumOfDay.get(date) - dayTargetMin(date));
  return { ...ctx, dayDiffs };
}

// Overtime account: the balance at the end of overtimeDate plus every following day
// (work + absences - daily target). Work days without an entry count as minus; today only counts
// once something is entered for it. The forecast also adds all future days with planned work time;
// other future days, including days with only an absence, are left out. Work time with an open end is
// not counted anywhere. Returns { current, forecast } (forecast null if the planned work time does not
// change the balance), or null if the account is off or not set up.
export function overtimeBalance(work, absences, ctx) {
  const { overtimeEnabled, overtimeDate, overtimeMin } = state.settings;
  if (!overtimeEnabled || !overtimeDate) return null;
  const totals = new Map();
  const add = (date, min) => {
    if (date > overtimeDate) totals.set(date, (totals.get(date) || 0) + min);
  };
  const counted = work.filter((e) => isCounted(e, ctx.overlaps));
  counted.forEach((e) => add(e.date, computeWorktimeStats(e, ctx).netMin));
  absences.forEach((a) => add(a.date, absenceCreditMin(a)));
  const workDates = new Set(counted.map((e) => e.date));

  const today = todayISO();
  let current = overtimeMin;
  for (let d = nextDayISO(overtimeDate); d < today; d = nextDayISO(d)) current += (totals.get(d) || 0) - dayTargetMin(d);
  let forecast = current;
  for (const [date, min] of totals) {
    if (date < today || (date > today && !workDates.has(date))) continue;
    const diff = min - dayTargetMin(date);
    forecast += diff;
    if (date === today) current += diff;
  }
  return { current, forecast: forecast !== current ? forecast : null };
}

// Home office quota of a month ("YYYY-MM-"): the share of home office in all work time of the month, absences are
// left out. Measured in days, a day with both counts half each, and on-call jobs are left out because they are
// no full working day. Returns null if the quota is off or no entry of the month has a kind yet, otherwise
// { home, office, percent, ok, missing: "home" or "office", amount }. amount is what can still be added or is
// needed of "missing" until the limit is reached exactly. home, office and amount are minutes or days.
export function homeOfficeQuota(work, ctx, monthPrefix) {
  const { quotaEnabled, quotaPercent, quotaKind, quotaBasis } = state.settings;
  if (!quotaEnabled) return null;
  const entries = work.filter((e) => e.date.startsWith(monthPrefix) && isCounted(e, ctx.overlaps));
  if (!entries.some((e) => e.workType)) return null;
  const inDays = quotaBasis === "days";
  let home = 0;
  let office = 0;
  if (inDays) {
    const days = new Map();
    for (const e of entries) {
      if (e.workType === "onCall") continue;
      const day = days.get(e.date) ?? { home: false, office: false };
      day[e.workType === "home" ? "home" : "office"] = true;
      days.set(e.date, day);
    }
    for (const day of days.values()) {
      const share = day.home && day.office ? 0.5 : 1;
      if (day.home) home += share;
      if (day.office) office += share;
    }
  } else {
    for (const e of entries) {
      const { netMin } = computeWorktimeStats(e, ctx);
      if (e.workType === "home") home += netMin;
      else office += netMin;
    }
  }
  const total = home + office;
  if (!total) return null;
  // Whole numbers on both sides, so exactly 60 % is not above 60 % because of rounding
  const diff = home * 100 - total * quotaPercent;
  const missing = diff > 0 ? "office" : "home";
  const ok = diff === 0 || diff > 0 === (quotaKind === "min");
  const exact = diff > 0 ? diff / quotaPercent : -diff / (100 - quotaPercent);
  // Rounded so that the limit is kept: what is needed up, what is still possible down (half days or minutes)
  const step = inDays ? 0.5 : 1;
  const amount = (ok ? Math.floor(exact / step + 1e-9) : Math.ceil(exact / step - 1e-9)) * step;
  return { home, office, percent: (home / total) * 100, ok, missing, amount };
}

// Vacation days of a full or half vacation day; other absences do not use vacation
export function vacationDays(absence) {
  return absence.type === "vacation" ? 1 : absence.type === "vacationHalf" ? 0.5 : 0;
}

// Vacation account of a year: days per year plus carry-over, both entered by hand per year. Entered vacation
// counts at once, like booked vacation: taken up to and including today, planned after today, and both are
// subtracted from what remains. Returns { total, taken, planned, remaining }, or null if the year is not set up.
export function vacationBalance(year) {
  const entry = state.settings.vacationYears[year];
  if (!entry) return null;
  const today = todayISO();
  let taken = 0;
  let planned = 0;
  for (const a of state.absences) {
    if (!a.date.startsWith(`${year}-`)) continue;
    if (a.date <= today) taken += vacationDays(a);
    else planned += vacationDays(a);
  }
  const total = entry.days + entry.carry;
  return { total, taken, planned, remaining: total - taken - planned };
}
