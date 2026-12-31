# Payday Ledger

Salary, spending and "going home" savings tracker for workers abroad. Works fully offline. English, Bangla, Malayalam, Tagalog.

- **Build for Play Store**: open this folder in Android Studio → let it sync → *Build → Generate Signed App Bundle* (signing settings come from `keystore.properties`). Raise `versionCode` in `app/build.gradle` each upload.
- **Quick test APK without Android Studio** (Linux): `tools/build-offline.sh` → `build-offline/PaydayLedger.apk`.
- **Pro**: switched off. See `PRO_SWITCH.md`.
- **Backups**: no Google Cloud setup needed. Backup files are saved or shared through the phone's own file and share screens.
- **Translations**: `translations/HOW_TO_REVIEW.md`.
- **What changed in 3.0 (and 2.0)**: `CHANGES.md`. **Phone tests**: `TEST_CHECKLIST.md`.
- **Design canvas** (all screens): https://claude.ai/artifact/4kJJMz1RhDWSyKaY71zU5E

Keep `release.keystore` safe and private. Every future update must be signed with it.
