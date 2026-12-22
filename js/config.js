// App-wide constants: version, storage keys, default settings.

// Increase together with VERSION in service-worker.js and the version in README.md on every release
export const APP_VERSION = "1.1.10";
export const FIRST_YEAR = 2025;

// Version of the stored data format (localStorage and backup files).
// Increase it when stored field names or structures change and add a conversion step in migrate.js.
export const DATA_VERSION = 3;

// All keys share one prefix because apps on the same origin (e.g. GitHub Pages) share one localStorage
export const TASKS_KEY = "chronoshift.tasks";
export const TIMER_STATE_KEY = "chronoshift.timer";
export const WORKTIME_KEY = "chronoshift.worktime";
export const SETTINGS_KEY = "chronoshift.settings";
export const ABSENCES_KEY = "chronoshift.absences";
export const LAST_BACKUP_KEY = "chronoshift.lastBackup";
export const LAST_CLOUD_BACKUP_KEY = "chronoshift.lastCloudBackup";
export const NEXT_REMINDER_KEY = "chronoshift.nextBackupReminder";
export const DATA_VERSION_KEY = "chronoshift.dataVersion";
export const ALL_KEYS = [
  TASKS_KEY,
  TIMER_STATE_KEY,
  WORKTIME_KEY,
  ABSENCES_KEY,
  SETTINGS_KEY,
  LAST_BACKUP_KEY,
  LAST_CLOUD_BACKUP_KEY,
  NEXT_REMINDER_KEY,
  DATA_VERSION_KEY,
];

export const DAY_MS = 24 * 60 * 60 * 1000;

// Available languages: one file locales/<code>.json each, named here in their own language
export const LANGUAGES = { de: "Deutsch", en: "English" };
export const FALLBACK_LANG = "en";

export const DEFAULT_SETTINGS = {
  weeklyHours: 40,
  // Work days as Date.getDay() values: 0 = Sunday, 1 = Monday … 6 = Saturday
  workDays: [1, 2, 3, 4, 5],
  restEnabled: true,
  restHours: 11,
  restBannerEnabled: true,
  // Time window for the rest period banner; equal values mean all day
  bannerFrom: "00:00",
  bannerTo: "00:00",
  autoBreakEnabled: true,
  // German Working Hours Act (§ 4 ArbZG): 30 min for more than 6 h, 45 min for more than 9 h.
  // Rules add up, so the second rule only adds the extra 15 minutes.
  breakRules: [
    { hours: 6, minutes: 30 },
    { hours: 9, minutes: 15 },
  ],
  theme: "system",
  language: "system",
  gdriveEnabled: false,
  // Overtime account: balance in minutes at the end of overtimeDate ("" = not set up yet)
  overtimeEnabled: false,
  overtimeDate: "",
  overtimeMin: 0,
  // Lists: earlier tasks shown below today's, and past and coming days of work time and absences
  // (0 = all, -1 = no coming days)
  taskListCount: 2,
  workListPast: 7,
  workListFuture: 7,
  // Home office quota per month: share of home office in percent, as an upper ("max") or lower ("min") limit,
  // measured in worked hours ("hours") or worked days ("days")
  quotaEnabled: false,
  quotaPercent: 60,
  quotaKind: "max",
  quotaBasis: "hours",
  // Vacation account: days per year and carry-over from the previous year, both entered by hand per year,
  // e.g. { "2026": { days: 30, carry: 2.5 } }
  vacationEnabled: false,
  vacationYears: {},
  // Public holidays imported from the OpenHolidays API: country and region code ("" = only nationwide holidays),
  // their display name at the time of the import and the date of the last import ("" = never)
  holidayCountry: "",
  holidayRegion: "",
  holidayLabel: "",
  holidaySynced: "",
};

// Choices for the list settings above
export const TASK_LIST_COUNTS = [2, 5, 10, 20];
export const WORK_LIST_PAST = [7, 14, 30, 0];
export const WORK_LIST_FUTURE = [-1, 7, 14, 30, 0];

// Kinds of work time; everything except "home" counts as office for the home office quota.
// Entries saved before version 1.1.10 have no kind and count as office.
export const WORK_TYPES = ["office", "home", "travel", "training", "onCall"];

// Kinds of absence; a half vacation day credits half the daily target, all others the full daily target.
// "dayOff" is a day the employer gives off without it being a public holiday (e.g. 24 and 31 December).
export const ABSENCE_TYPES = ["vacation", "vacationHalf", "sick", "holiday", "dayOff"];

// Weekdays in display order starting with Monday, as Date.getDay() values
export const WEEK_FROM_MONDAY = [1, 2, 3, 4, 5, 6, 0];

export const VIEWS = ["tasks", "worktime", "calendar", "settings"];
