# Phone test checklist: Payday Ledger 3.0

Install `PaydayLedger-3.0.apk` **over version 2.0** (don't uninstall first), so the update path gets tested. Then also try a fresh install on a second phone if you can.

## 0. Update from 2.0 (data safety)
- [ ] Before updating, note your numbers (salary, spent, goals and how much is in them).
- [ ] Install 3.0 over it. No welcome screen appears (you already use the app).
- [ ] Everything is still there with the same totals. Goals keep their money. Old categories still show on old entries.
- [ ] The app icon on the home screen is the new sunrise. With themed icons on (Android 13+), it turns one colour.

## 1. First launch (fresh install or after "Clear data")
- [ ] Slate welcome screen with the sunrise, the three promises and the language buttons.
- [ ] Tap বাংলা / മലയാളം / Tagalog: the whole screen switches at once.
- [ ] "Get started" opens "Start your ledger". "New phone? Restore your backup" opens the file picker.

## 2. Languages (each of: English, বাংলা, മലയാളം, Tagalog)
- [ ] Settings → Language switches instantly.
- [ ] Walk through Home, Activity, Stats, Settings, My goals, a goal page, Backup & Restore, About, every sheet: no English left (except names you typed), nothing cut off, no boxes for letters.
- [ ] Amounts and dates use English digits.

## 3. Goals
- [ ] My goals → Add a goal → pick a type → name filled in → amount → tap "5 yrs" → "Put aside each payday" shows an amount and "Ready by …".
- [ ] Make 3 goals. All stay active (no limit).
- [ ] Open a goal: progress, 25/50/75/100%, history. **Take out** 100 → the goal goes down and "Left to spend" goes up by 100. Tap the "Took out" line to change or delete it.
- [ ] Edit → Pause → it moves to "Paused"; Resume brings it back. Delete asks twice.
- [ ] Photo still works (Edit → Add photo).

## 4. Payday
- [ ] + → Income → Salary → Add. "Share your saving" shows your save-first amount and your goals.
- [ ] −/+ change by 50, typing works, "Split evenly" shares it out. The bar says "All shared" when it adds up.
- [ ] "Put it aside" → each goal goes up by its amount. Next payday the same split is filled in.
- [ ] Then "Payday! Back up this month?" appears. Save backup file and Share backup file both work. "Not now" closes it.

## 5. Payday reminders
- [ ] Settings → Payday & reminders → pick tomorrow's date → Save. Android 13+ asks to allow notifications → Allow.
- [ ] That evening around 7 PM: "Payday is tomorrow".
- [ ] Next morning around 9 AM: "It's payday!" Tapping it opens the app at "add salary".
- [ ] Restart the phone: reminders still come.
- [ ] Switch both reminders off → nothing comes.

## 6. Expenses and categories
- [ ] + → Expense: icon grid with all categories, 4 per row; tap selects.
- [ ] "Something else" → name "Gym", pick an icon and colour → Add category → it is selected in the entry. It shows in Settings → Your categories, in budgets and in Stats.

## 7. Backup & Restore (Settings → Backup & Restore)
- [ ] Save backup file → choose Google Drive or Downloads → "Backup file saved". The top card says "Your data is backed up" with the time.
- [ ] Share backup file → WhatsApp → send to yourself. The file arrives as a .json file.
- [ ] Restore from a backup file → pick that file → it shows entries and goals → confirm → data replaced. "Copies on this phone" now has a "Before a restore" copy; "Put back" returns the earlier data.
- [ ] Pick a random file (a photo) → "This is not a Payday Ledger backup file." Nothing changes.

## 8. Backup password
- [ ] Settings → Backup password → type a password twice → Save. Settings shows "On".
- [ ] Save a backup file. Restore it → "This backup is locked" → wrong password → "That password is not right" → right password → restore works.
- [ ] On a second phone, restore the same file: it asks for the password too.
- [ ] Turn the lock off → it asks first. New files are not locked.

## 9. Weekly copy
- [ ] Leave "Weekly copy on this phone" on. Within a day, Backup & Restore shows a "Weekly copy" under Copies on this phone.
- [ ] Android 10+: the Files app shows Documents → PaydayLedger → payday-ledger-weekly.json.
- [ ] Uninstall the app → the file in Documents is still there → reinstall → "Restore your backup" → pick it → data back.

## 10. Offline, privacy, general
- [ ] Airplane mode: everything works (there is no internet in the app at all).
- [ ] Phone Settings → Apps → Payday Ledger → Permissions: only Notifications (no internet, no storage, no contacts).
- [ ] Back button: sheet closes → sub-page goes back → Home → leaves the app.
- [ ] Dark mode on the phone → app follows (slate cards, peach buttons).
- [ ] Settings → About & privacy → "Rate Payday Ledger" opens the Play Store.

## 11. Pro is invisible (PRO_ENABLED = false)
- [ ] In every language: no "Pro", price, "buy", "purchase", "PDF report" or colour themes anywhere.
