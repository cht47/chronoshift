# ChronoShift

A fast, private time tracker for your phone. Track tasks with one tap, log your working hours and keep an eye on your legal rest period – all stored locally on your device, no account, no cloud.

Built as a Progressive Web App (PWA): open it in the browser, install it to your home screen and use it offline like a native app.

**Version:** 1.1.10

👉 **Use it now:** https://cht47.github.io/chronoshift/

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="screenshots/track-time-dark.jpg">
    <img src="screenshots/track-time-light.jpg" alt="Track time with a running task" width="160">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="screenshots/work-time-dark.jpg">
    <img src="screenshots/work-time-light.jpg" alt="Work time with weekly overview, overtime, vacation left and types of work time" width="160">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="screenshots/calendar-dark.jpg">
    <img src="screenshots/calendar-light.jpg" alt="Calendar with home office quota and day details" width="160">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="screenshots/settings-dark.jpg">
    <img src="screenshots/settings-light.jpg" alt="Settings" width="160">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="screenshots/vacation-dark.jpg">
    <img src="screenshots/vacation-light.jpg" alt="Vacation account and public holidays" width="160">
  </picture>
</p>

## ✨ Features

### ⏱️ Track time
- Start a task with one tap (or press Enter on the keyboard)
- Live timer while a task is running – it keeps running even if you close the app
- Shows today's tasks and the most recent earlier ones (2 by default, adjustable under *Settings → Lists*); older entries are in the calendar
- The description of a finished task can be changed afterwards; its times stay as recorded
- Transfer a finished task of less than 24 hours to work time, e.g. an on-call job: the form is filled in for you to check, the task stays and is marked as transferred
- Made for quick use, e.g. logging on-call jobs or project time

### 💼 Work time
- Log start and end of your working day, editable at any time
- Don't know yet when you'll finish? Leave the end open for today: the entry is highlighted in red, only counted once the end is entered, and a banner at the top reminds you of it
- Breaks either entered manually (exact from–to times) or deducted automatically
- Configurable automatic break rules that add up (default as required by German law: 30 min for more than 6 h, another 15 min for more than 9 h)
- Types of work time: office, home office, business trip, training and on-call
- Several entries per day, e.g. office in the morning and home office in the afternoon: the break rules apply once to the whole day, and the gap between two entries counts as a break, so only the missing rest is deducted (from the longest entry). An entry of more than 6 hours always keeps its own break, e.g. when you work again in the evening. On-call entries never have an automatic break and do not affect the breaks of other entries. Days saved before version 1.1.10 keep their break per entry until you add or edit an entry on them
- Night shifts across midnight are supported
- Absences (vacation, half-day vacation, sick leave, public holiday, a day off from your employer such as 24 and 31 December) for a single day or a date range; they count towards the daily target
- Overlapping entries can be saved (e.g. while correcting times), but are highlighted in red and not counted twice in the weekly total
- The list shows the last and the next 7 days (adjustable separately under *Settings → Lists*); entries with an error always stay visible
- Weekly overview with progress bar: actual hours vs. weekly target and the difference
- Optional overtime account: enter your balance on a given date (e.g. the monthly carry-over from your employer), the app keeps it up to date and shows a forecast including days you already planned
- Difference to the daily target for each day; work on days off counts entirely as overtime

### 🌴 Vacation & public holidays
- Optional vacation account: enter your vacation days and the carry-over for each year yourself, as the rules differ between countries and employers
- The *Work time* tab shows the vacation left this year; vacation counts as soon as it is entered, and a half vacation day counts 0.5
- Import the public holidays of your country and region (e.g. a German state) for this year and next year with one tap, from the [OpenHolidays API](https://www.openholidaysapi.org); once the holidays of next year are missing, the settings show a hint
- Holidays on days off are shown in the calendar too, but count no time; vacation on a public holiday is replaced by the holiday; importing again replaces the holidays imported before, holidays you entered yourself stay

### 😴 Rest period
- Shows when your minimum rest period ends, based on the latest task or working day
- Duration is configurable (e.g. 11 h in Germany/EU, UK, Switzerland; 8 h in Canada) or can be turned off completely
- Optional banner at the top, limited to a time window (e.g. only outside regular working hours)
- Work time entered in advance only counts once it has started
- While work time has an open end, the rest period starts after the end of work, like with a running task (also for night shifts across midnight)

### 📅 Calendar
- Monthly overview with markers for tasks, work time and errors (overlapping work time entries or an open end)
- Monthly totals of work time and tasks below the calendar
- Optional home office quota per month as an upper or lower limit, e.g. at most 60 %, measured in hours or days: shows your share and how much office or home office is still needed or possible. Everything except home office counts as office, absences are left out; measured in days, a mixed day counts half each and on-call entries are left out
- Tap a day to see its entries, delete them or edit work time; an empty day has a button to add an entry for it

### ⚙️ Settings
- Light, dark or system theme
- German and English, following the device language by default
- Lists: how many earlier tasks and how many past and coming days of work time are shown
- Converter between hours and minutes and decimal hours in both directions (e.g. 6 h 03 min = 6.05 h), for time recording systems that use decimal hours
- Weekly hours and work days Mon–Sun (daily target is calculated)
- Backup and restore of all tasks, work time, absences and settings as a JSON file; a reminder pops up at startup if there was no backup for 30 days (and then again every 30 days)
- Optional cloud backup to Google Drive: stored in a folder only ChronoShift can access, the latest 10 backups are kept
- Excel export (.xlsx) for tasks and for work time including absences – opens in Excel, Google Sheets, Numbers and LibreOffice
- Delete entries before a chosen date (tasks, work time and/or absences), or reset everything (with a 5-second safety countdown)

## 📱 Installation

1. Open https://cht47.github.io/chronoshift/ in your browser.
2. Install it:
   - **Android (Chrome):** menu ⋮ → *Install app* / *Add to home screen*
   - **iPhone/iPad (Safari):** share button → *Add to Home Screen*
   - **Windows/macOS/Linux (Chrome, Edge):** install icon in the address bar
3. Done – the app now works offline.

## 🔒 Data & privacy

- All data is stored **only on your device** (browser `localStorage`). Nothing is sent to a server.
- The app loads no external resources: no CDN, no fonts, no tracking. The only exceptions are the optional Google Drive backup and the optional import of public holidays: the app connects to Google or to the OpenHolidays API only when you tap one of their buttons.
- Storage is limited by the browser to about 5 MB – enough for many years of entries. Current usage is shown under *Settings*.
- **Clearing your browser data deletes all entries.** Create a backup under *Settings → Backup* regularly; it can be restored on any device. A task that is currently running is not part of the backup.
- The app asks the browser to keep its data even when storage runs low (persistent storage).
- Data is stored per browser and device and is not synced between devices.
- Full privacy policy: https://cht47.github.io/chronoshift/privacy.html

## 🛠️ Development

The app is plain HTML, CSS and JavaScript (ES modules) – no framework, no build step.

Serve the folder with any static web server, for example:

```bash
npx serve .
```

Then open the URL shown in the terminal (e.g. http://localhost:3000).

> **Note:** Opening `index.html` directly from disk (`file://`) is not supported. This is a browser security restriction, not a bug: browsers block loading local files such as the language files in `locales/`, and offline mode and installation only work over `http(s)://`.

### Project structure

| File | Purpose |
|---|---|
| `index.html` | Markup of all views and dialogs |
| `css/app.css` | App styles on top of Pico CSS |
| `js/app.js` | Entry point: startup, navigation, service worker registration |
| `js/config.js` | Version, storage keys, default settings, languages |
| `js/state.js`, `js/storage.js` | Shared app state and loading/saving in `localStorage` |
| `js/migrate.js` | Converts data and backups from older data formats |
| `js/tasks.js`, `js/worktime.js`, `js/absence.js`, `js/calendar.js`, `js/settings.js`, `js/settings-nav.js`, `js/data.js` | One module per area of the app |
| `js/rest.js`, `js/worktime-calc.js` | Rest period and work time calculations |
| `js/gdrive.js` | Google Drive cloud backup (sign-in and Drive API, loaded only when used) |
| `js/holidays.js` | Import of public holidays from the OpenHolidays API, with the dialog to choose country and region |
| `js/i18n.js`, `js/ui.js`, `js/util.js`, `js/icons.js`, `js/xlsx.js` | Translations and formatting, dialogs, helpers, icons, Excel export |
| `locales/*.json` | UI texts per language |
| `pico.min.css` | [Pico CSS](https://picocss.com) v2.0.6, bundled locally |
| `service-worker.js` | Offline support (network first, cache as fallback when offline or after 3 seconds without an answer) |
| `manifest.json` | PWA manifest |
| `privacy.html` | Privacy policy (German and English) |
| `icon.svg` | App icon source, also used as favicon |
| `icon-*.png`, `apple-touch-icon.png` | App icons rendered from `icon.svg` (regular, Android maskable, iOS) |

### Data format
All data is stored in `localStorage` under keys starting with `chronoshift.` (see `js/config.js`). The structure of each entry is described at the top of `js/storage.js`; backup files contain the same data (see `js/data.js`).

The data format has its own version number, `DATA_VERSION` in `js/config.js`, which is stored next to the data and written into every backup. When you rename or restructure stored fields:
1. Increase `DATA_VERSION`.
2. Add a step to `STEPS` in `js/migrate.js` that converts data of the previous version.

At startup the app converts stored data of older versions once; backups of older versions are converted when they are restored. Older backups therefore always stay usable.

### Releasing a new version
- Increase the version with every release, e.g. `1.1.0` → `1.1.1`, in three places:
  - `APP_VERSION` in `js/config.js` (shown in the settings)
  - `VERSION` in `service-worker.js` (renews the offline cache so every device picks up the update)
  - the version at the top of this README
- If you add, rename or remove files that must work offline, also update `FILES_TO_CACHE` in `service-worker.js`.

## 🌍 Languages

The app ships with German and English. By default it follows the device language and falls back to English if that language is not available. It can be changed under *Settings*.

To add a language:
1. Copy `locales/en.json` to `locales/<code>.json` (e.g. `fr.json`) and translate the values. Keep the keys and `{placeholders}` unchanged.
2. Add the language to `LANGUAGES` in `js/config.js`, e.g. `fr: "Français"`.
3. Add the file to `FILES_TO_CACHE` in `service-worker.js` so it is available offline.

Texts missing from a translation automatically fall back to English.

## ✅ Compatibility

Current versions of Chrome, Edge, Firefox and Safari on desktop and mobile.

## 📄 License

ChronoShift is source-available under the MIT License with the Commons Clause (see [`LICENSE`](LICENSE)).

- ✅ Free to use, modify and share – privately and within companies
- ❌ Selling the software, or paid services based on it (e.g. hosting, customization, support), is not permitted

Third-party components (Pico CSS, Lucide icons) keep their own licenses, see [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md).

## 🤝 Contributing

Contributions are welcome. By submitting a contribution, you agree that it may be used by the author under any license, including commercial licenses.

© 2025–2026 Daniel Herbst
