# Payday Ledger 3.0: what changed

New look and new features, built on 2.0. Same data, same signing key, so it installs as an update over 2.0 and 1.0. Data version goes from 2 to 3 (nothing removed; new settings get defaults). Version code 3, version name 3.0.

## Brand
- **Colours "Slate & peach"**: slate #33414F, peach #FFB38A, ink #1A222B, background #F5F6F7. Light and dark mode. No green any more.
- **Logo "Calm dawn"**: a peach sun rising over a ledger line. New app icon (adaptive icon with a monochrome layer for themed icons on Android 13+), small notification icon, logo in the app.
- **First launch screen**: slate screen with the sunrise, the three privacy promises, the language picker, "Get started" and "New phone? Restore your backup". Replaces the old full-screen language picker. Existing users never see it.

## Screens
- **Bottom menu**: Home, Activity, Stats, **Settings** (the old Plan tab, same view id `plan`).
- **Home**: slate "Left to spend" card with a peach bar (share of spending money used), "Payday in N days" chip when a payday is set, daily amount until payday, Income / Saved first / Spent tiles, top goal with "+N more goals", bills due, recent entries with icons, budgets.
- **Settings**: Money (My goals, Payday & reminders, Currency), Backup (Backup & Restore, Backup password), App (Language, About & privacy), then Planning (Save before you spend, budgets, fixed bills, your categories, CSV export).
- **About & privacy** page and **Backup & Restore** page (see Backup below).

## Savings goals
- **Any number of goals, free for everyone** (owner decision). Pro no longer limits goals.
- 13 goal types with line icons: going home, build a house, buy a plot, buy a flat, emergency fund, children's education, wedding, Hajj/Umrah, business back home, parents' medical care, pay off a loan, motorbike or car, something else.
- New goal in two steps: pick the type, then name, amount, already saved, and "when" (1, 2, 3, 5, 10 years or a date). Shows "Put aside each payday", the ready-by month, the share of salary, and a gentle warning above 40%.
- **My goals** page: total saved in all goals, the payday split, active / paused / reached goals, "Add a goal".
- **Goal page**: progress with 25/50/75/100% marks, each payday (3-month average), "at this pace" month, behind-schedule tip with "Change split" / "Move the date", history, **Take out** (saved as a negative saving for the goal, so the money goes back to "left to spend") and **Add money**.
- **Payday split**: on payday the "save first" amount (salary × your %) is shared between active goals with −/+ (steps of 50), typing, or "Split evenly". The split is remembered for next payday (`settings.split`).

## Expenses
- Category picker is now an icon grid (4 per row). New categories: Laundry, Mobile & data, Charity & zakat, Clothes & shoes, Loan payment, Documents & fees. "Gifts & charity" became "Gifts & Eid". Old entries keep their categories.
- **Something else**: make your own category from the entry sheet or Settings, with a name, one of 12 icons and one of 8 colours (`custom.expense/income[].icon` and `.tint`).
- Icons everywhere a category shows (lists, budgets, bills).

## Backup (no Google Cloud, no internet)
- **Google Drive API removed** (`DriveBackup.java` deleted, `GOOGLE_DRIVE_SETUP.md` removed). The app has **no internet permission** now.
- **Save backup file**: the phone's own save screen (Google Drive, Downloads or any folder appear there).
- **Share backup file**: the share menu (WhatsApp, email, Telegram, Quick Share…), through `BackupFileProvider` (read-only, only for the app the user picks).
- **Restore from a backup file**, with a confirm step and a safety copy first (as before).
- **Backup password** (optional): files are locked with AES-256-GCM; the key is made from the password with PBKDF2 (60,000 rounds). Only the key is stored, in `pl_secret.xml`, which Android Auto Backup leaves out. Opening a locked file asks for the password.
- **Weekly copy on this phone**: once a week (JobScheduler, no internet) a copy goes to the app's files (kept 2) and, on Android 10+, to `Documents/PaydayLedger/payday-ledger-weekly.json`, so it survives an uninstall. Locked if a password is set.
- **Payday backup prompt** after the salary and split: Save / Share / Not now (can be switched off).
- Backup page shows the last backup time and how it was made.

## Payday & reminders
- Pick your payday (1–31; 29–31 move to the last day in short months).
- Notifications (`ReminderReceiver`, AlarmManager, inexact): the evening before payday (7 PM) and on payday (9 AM). Tapping the payday one opens "add salary". Re-scheduled after restart and app update. Android 13+ asks for notification permission when you switch reminders on.

## Text and translations
- About 170 new texts in English, Bangla, Malayalam and Tagalog (machine-written, waiting for native-speaker review like the rest). `translations/translation-review.csv` is updated.
- Old Google Drive texts removed.

## Files
| File | What changed |
|---|---|
| `assets/js/app.js` | Icons, new categories and goal types, welcome screen, Home, Settings, goals pages, goal steps, payday split, take out, custom categories, backup / password / about pages, payday & reminders, data version 3. |
| `assets/css/app.css` | Slate & peach colours (light and dark), styles for all new pieces. |
| `assets/index.html` | New logo, Settings tab with a gear icon. |
| `assets/i18n/*.js` | New and updated texts in 4 languages. |
| `java/.../MainActivity.java` | Drive removed; share, password, unlock, weekly copy, reminders, app version, rate-the-app; opens "add salary" from a notification. |
| `java/.../Store.java` | Password lock/unlock, weekly copy (app files + Documents), share file, last-backup info. |
| `java/.../BackupJob.java` | Now the weekly copy (no internet). |
| `java/.../BackupFileProvider.java` | New: gives the share menu read access to the backup file. |
| `java/.../ReminderReceiver.java` | New: payday notifications. |
| `java/.../DriveBackup.java` | Removed. |
| `AndroidManifest.xml` | No INTERNET / network state; POST_NOTIFICATIONS; receiver and provider; round icon; singleTop. |
| `res/` | New launcher icons (adaptive + legacy PNGs), notification icon, slate & peach window colours, brand colours. |
| `app/build.gradle`, `tools/build-offline.sh` | Version 3 / 3.0. Offline build keeps the adaptive icon. |
| `tests/` | `design3.test.js` (new screens), other tests updated; `PW_CHROME` lets them use an installed Chrome. |

---

# Payday Ledger 2.0: what changed

Built on version 1: same screens (Overview, Activity, Statistics, Plan), same data, same signing key, so it installs as an update. Everything works offline. No own server, no database backend, no paid service.

## Project layout (new: Android Studio / Gradle structure)

```
app/src/main/assets/        the app screens (HTML/CSS/JS) — was assets/index.html in v1
app/src/main/java/...       Android side
app/src/pro/java/...        Pro purchase code (only compiled when PRO_ENABLED = true)
tools/                      offline build + translation CSV tools
translations/               translation-review.csv for native speakers
```

## Files and what each change does

| File | Status | What it does |
|---|---|---|
| `app/src/main/assets/index.html` | changed (was v1 `index.html`) | Now just the app shell. All text, styles and logic moved into separate files. |
| `app/src/main/assets/css/app.css` | new (from v1 styles) | Same design. Now RTL-ready (start/end instead of left/right). Buttons, tabs and labels wrap instead of cutting off long Malayalam/Bangla words. Bundles Noto Sans Bengali and Noto Sans Malayalam fonts. Styles for the goal card, celebration screen, language picker, what-if box and the (hidden) Pro themes. |
| `app/src/main/assets/js/app.js` | new (from v1 script) | All v1 logic kept. Added: going-home goals (type, target, date, photo; 1 active goal free); payday "How much goes to [goal]?" with suggested amount; goal card on top of the Overview with "at this pace" countdown (average of the last 3 months); one-time 25/50/75/100% celebrations; what-if tip and live slider on Statistics; "Sent home" category with "Count this toward my goal?"; Sent home card in Statistics; language picker and switching; Backup section (Drive, file, safety copies); data migration from v1; Pro screens and gates that only exist when PRO_ENABLED is true. Every visible word comes from the string files. |
| `app/src/main/assets/i18n/en.js, bn.js, ml.js, tl.js` | new | All app text in English, Bangla, Malayalam and Tagalog (452 English strings; the translations have 444 because English alone needs a few extra "1 month"-style singular forms), including errors, toasts and Android screen titles. |
| `app/src/main/assets/i18n/i18n.js` | new | Tiny string registry, so adding Hindi/Nepali/Urdu is one new file. |
| `app/src/main/assets/fonts/noto-sans-*` | new | Bangla and Malayalam fonts bundled so they render the same on every phone. |
| `app/src/main/java/.../MainActivity.java` | changed | Web view host as before, plus: bridge for data file, photos, Drive, backup files, safety copies, PDF printing and Pro; photo picker (resized to 1000 px, rotation fixed); system account picker for Drive; predictive back on Android 13+; keeps content clear of the status bar and keyboard on Android 15/16. |
| `.../Store.java` | new | Saves the ledger to `files/ledger.json` with atomic writes (no half-written files). Goal photos in `files/photos/`. Builds and applies backups (ledger + photos). Saves a local copy before any restore/import (keeps the last 5). |
| `.../DriveBackup.java` | new | Google Drive backup into the hidden appDataFolder using only the `drive.appdata` scope. Upload, list, download, keep the newest 3, delete older ones, retry once on an expired token, clear error codes. |
| `.../BackupJob.java` | new | Android JobScheduler jobs: a backup right after each payday entry (or "Back up now" while offline), and a daily check that backs up if the last backup is 7+ days old. Both wait for internet. |
| `.../ProConfig.java` | new | **The Pro switch**: `PRO_ENABLED = false`. |
| `.../ProStore.java` | new | Small interface between the app and the purchase code. |
| `app/src/pro/java/.../pro/BillingPro.java` | new | Google Play Billing (Library 9.1.0 API) for one-time product `pro_unlock`: price, buy, acknowledge immediately, check purchases on every start, restore, store isPro locally. Not compiled while Pro is off. |
| `app/src/main/AndroidManifest.xml` | changed | Auto Backup with rules; INTERNET + network state (Drive only); boot permission (keeps the weekly backup schedule); backup job service; predictive back. |
| `app/src/main/res/xml/backup_rules.xml`, `data_extraction_rules.xml` | new | Android Auto Backup includes the ledger, photos, safety copies and settings. Drive login details are left out, so after a reinstall you reconnect Drive. |
| `app/build.gradle`, `build.gradle`, `settings.gradle`, `gradle.properties`, `gradlew*`, `gradle/` | new | Android Studio project. Reads `PRO_ENABLED` and adds the billing library only when it's true. Signs with the same key as v1. |
| `tools/build-offline.sh` | new | Builds a signed test APK without Android Studio (how the attached APK was made). |
| `tools/export_translations_csv.py`, `tools/import_translations_csv.py`, `tools/i18n_lib.py` | new | Make the review CSV, and read corrections back into the string files (checks `{placeholders}`, prints reviewer comments). |
| `translations/translation-review.csv`, `HOW_TO_REVIEW.md` | new | Review file for native speakers and instructions. |
| `PRO_SWITCH.md`, `GOOGLE_DRIVE_SETUP.md`, `TEST_CHECKLIST.md` | new | How to switch Pro on, Google Cloud steps, phone test list. |

## Data safety
- Version 1 kept data inside the web view's storage. On first start, 2.0 copies it into `ledger.json` once and leaves the old copy untouched.
- Migration v1 → v2: goals get the new fields (type, date, photo, status). If you had more than one goal, the extras are **paused**, never deleted, and all saved amounts stay. Milestones you had already passed are marked as celebrated so you don't get old pop-ups. App-written notes ("Pay yourself first", "Salary") become language-neutral so they show in the chosen language.
- A data `v` number is stored so future versions can migrate safely too.
- All amounts use the existing currency setting (QAR) with English digits.

## Choices I made (easy to change)
- **What-if** skips rent, bills, sent-home money, family support, health and education when picking "the biggest category", because telling someone to cut rent or money for family isn't useful. The sentence says "Spend X less here" (clearer than "Save X less").
- **Sent home → Yes** counts the money toward the goal *and* as money that left your wallet this month, so "Left to spend" stays correct.
- **Google sign-in** uses the phone's own Google account system (no extra library), asking only for `drive.appdata`. See the note at the end of `GOOGLE_DRIVE_SETUP.md`.
- The **test APK** targets Android 14 (API 34); the Android Studio build targets API 36 for Play.
