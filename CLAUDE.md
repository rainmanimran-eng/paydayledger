# Payday Ledger: notes for Claude

Android app for migrant workers in the Gulf (owner: Imran, based in Qatar) to track salary, spending, "sent home" money and savings goals. Version 3.0 (design "Slate & peach", logo "Calm dawn"; all screens are on the design canvas: https://claude.ai/artifact/4kJJMz1RhDWSyKaY71zU5E). Package `com.imran.paydayledger`.

## Hard rules (from the owner)
- **Fully offline.** No own server, no database backend, no paid service, no Google Cloud. The app has **no INTERNET permission** (only Play Billing would add it, when Pro is on). Backups go through the phone's own save/share screens.
- **Never lose user data.** Any change to the stored data shape needs a migration in `migrate()` in `app.js` and a bump of `DATA_VERSION`. Old fields are never deleted; extra goals get paused, not removed.
- **Currency:** use the stored currency setting (`S.settings.currency`, which is QAR). Amounts always use English digits (`Intl.NumberFormat("en-US")`), in every language.
- **No hard-coded text.** Every visible string, including toasts, errors and Android chooser titles (`native_*` keys), goes in `app/src/main/assets/i18n/*.js` and is read through `t("key", {placeholders})`. Add the key to **all four** language files: en, bn (Bangla), ml (Malayalam), tl (Tagalog). Write in simple, everyday words for workers with basic reading skills, not formal or bookish ones.
- **RTL-ready:** CSS uses logical properties (inline-start/end, `text-align:start`). Never add left/right for layout.
- **Long words:** Malayalam and Bangla must wrap, not get cut off. Check small screens (360px).
- **Pro stays OFF.** `ProConfig.PRO_ENABLED = false`. While it's false there must be no Pro, price, purchase or "Pro feature" text anywhere, and no billing code or library in the build. **Any number of goals is free for everyone** (owner decision, Nov 2026). Pro (when on) = PDF report + colour themes. Only the owner switches Pro on, after employer approval (see `PRO_SWITCH.md`).
- **Don't rewrite existing screens.** Build on what's there. Follow the design canvas for look and wording.
- **Brand:** slate #33414F, peach #FFB38A, ink #1A222B, background #F5F6F7. No green. Peach is never used for text on light backgrounds.
- Owner prefers QAR for currency examples. Keep explanations plain and non-technical where possible.

## How it's built
- A WebView app. The UI is HTML/CSS/JS in `app/src/main/assets/`:
  - `index.html` is the shell; `css/app.css` the styles; `js/app.js` all screens and logic: Home, Activity, Stats, Settings (view id `plan`), sub-pages My goals (`goals`), a goal (`goal`), Backup & Restore (`backup`), About (`about`), the first-launch welcome overlay, sheets, celebrations.
  - Icons are line paths in `ICON` (24 px grid) drawn by `svgI()`; `badge()` puts one in a coloured circle using the `--tn-*` / `--ti-*` colour pairs in `app.css`. Categories get their colour family from `TINT`; goal types from `GOAL_TYPES` (icon `ICON["g_"+type]`).
  - `i18n/i18n.js` is the registry, plus `en.js`, `bn.js`, `ml.js`, `tl.js`.
  - `fonts/` holds Inter and Bricolage, plus Noto Sans Bengali and Malayalam.
- The Android side is in `app/src/main/java/com/imran/paydayledger/`:
  - `MainActivity.java`: WebView host and the `window.Android` JS bridge (data, photos, backup files, share, password, reminders, print, Pro). It sends events back with `window.__native(type, json)`. It also saves the `native_*` texts to prefs (`str_*`) so notifications use the chosen language.
  - `Store.java`: data in `files/ledger.json` (AtomicFile), photos in `files/photos/`, backup build/apply, password lock (AES-256-GCM, PBKDF2 key kept in `pl_secret.xml`, not auto-backed-up), weekly copy (app files + `Documents/PaydayLedger` on Android 10+ via MediaStore), and copies in `files/local-copies/` (`before-restore-*` newest 5, `weekly-*` newest 2).
  - `BackupFileProvider.java`: read-only content provider so the share menu can send the backup file.
  - `BackupJob.java`: JobScheduler, about daily, no network: makes the weekly copy when the last one is 7 days old.
  - `ReminderReceiver.java`: AlarmManager (inexact) at 9 AM and 7 PM; shows "It's payday!" / "Payday is tomorrow". Re-scheduled on boot and app update. Notification channel by reflection (API 23 build).
  - `ProConfig.java` (the switch) and `ProStore.java` (interface). `app/src/pro/java/.../BillingPro.java` is Play Billing 9.x, compiled only when Pro is on. `app/build.gradle` reads the flag from `ProConfig.java`.
- Auto Backup rules are in `res/xml/backup_rules.xml` and `data_extraction_rules.xml`. Only `pl.xml` prefs are included; `pl_secret.xml` (backup key) is deliberately left out.
- Version 1 stored data in WebView localStorage (`payday-ledger-qar-v1`). `init()` migrates it once into the data file.

## Code style constraints
- **Java:** no lambdas in `app/src/main/java`, because the offline build uses old `dx`, which can't handle them. Use anonymous classes. Code must compile against API 23 (`android-23.jar`). Use reflection for newer APIs; see `registerPredictiveBack()` and `exifRotation()`.
- **JS:** plain ES2017, no build step, no frameworks, no external network (CDNs, Google Fonts).

## Commands
- **Android Studio / Gradle (Play build):** open the root folder and run `./gradlew assembleRelease` or `bundleRelease`. Needs `keystore.properties` and `release.keystore` at the root (git-ignored; copy them in from the owner's private files).
- **Quick APK on Linux without Gradle:** `tools/build-offline.sh` (needs `apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23`).
- **Browser tests** (fake Android bridge, all 4 languages, Pro on/off, backup screens, all 3.0 screens in `design3.test.js`): `cd tests && npm install && npx playwright install chromium && npm test`. If Playwright can't download its browser, use an installed Chrome: `PW_CHROME=/usr/bin/google-chrome npm test`. Screenshots go to `tests/out/`. Run these after any UI or text change.
- **Translations:**
  - `python3 tools/export_translations_csv.py` makes `translations/translation-review.csv`.
  - `python3 tools/import_translations_csv.py <file.csv>` reads corrections back in. It checks placeholders and prints reviewer comments.

## Status / open items
- Version 3.0 is tested in a browser and builds with `tools/build-offline.sh`. Not yet run on a real phone; the Gradle build has not been run yet (first sync may need small fixes or an AGP version bump).
- Phone checks still to do: payday notifications, Android 13 notification permission, the share menu, the Documents/PaydayLedger weekly copy (Android 10+). See `TEST_CHECKLIST.md`.
- `BillingPro.java` was compile-checked only against stand-in classes, not the real library. Before switching Pro on, decide what Pro offers now that goals are free (`PRO_SWITCH.md`).
- Translations were machine-written and are waiting for native-speaker review (`translations/HOW_TO_REVIEW.md`). About 170 texts are new in 3.0.
- No privacy policy link yet; Google Play needs one before publishing.
- Phone test plan: `TEST_CHECKLIST.md`.
