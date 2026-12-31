# Translation review

`translation-review.csv` has every word in the app.

**For reviewers** (send this part to each native speaker):
1. Open the file in Excel or Google Sheets (File → Import, UTF-8).
2. Only look at your language column (Bangla, Malayalam or Tagalog).
3. If a text sounds wrong, bookish or hard to understand, **type the better text straight into that cell**.
4. Keep anything in curly brackets exactly as it is, e.g. `{amt}`, `{goal}`, `{n}`. You may move it within the sentence. The app puts the amount, goal name or number there.
5. Keep numbers in English digits (1, 2, 3).
6. Put questions or explanations in your "comments" column, not in the text.
7. "Where it appears" tells you the screen. Menu words must be short.
8. Save as **CSV UTF-8** and send the file back.

**For Imran / the developer**, to put corrections into the app:
```
python3 tools/import_translations_csv.py path/to/returned-file.csv
python3 tools/export_translations_csv.py   # refresh the CSV for the next round
```
The import script only changes filled-in cells that differ, skips any row where a `{placeholder}` was broken (and lists it), and prints all reviewer comments. Then rebuild the app.

Adding a language later (Hindi, Nepali, Urdu): copy `app/src/main/assets/i18n/en.js` to e.g. `hi.js`, change the first line to `I18N_ADD("hi", {`, set `_name` (e.g. "हिन्दी"), translate, add `<script src="i18n/hi.js"></script>` in `index.html`, and add the column to `LANGS`/`COLS` in the two tools scripts. For Urdu set `"_dir": "rtl"`. The layout already mirrors.
