#!/usr/bin/env python3
"""Build translations/translation-review.csv from the app's string files.
Run:  python3 tools/export_translations_csv.py
Open the CSV in Excel or Google Sheets. It is UTF-8, so Bangla and Malayalam show correctly."""
import csv, os, sys
sys.path.insert(0, os.path.dirname(__file__)); import i18n_lib as L

CONTEXT = [  # key prefix -> where the text appears (helps translators)
 ('_', 'Language name shown in the language picker'), ('nav_', 'Bottom menu (very short, 1-2 words)'),
 ('month_', 'Month name'), ('mon_', 'Short month name (3-5 letters)'), ('wd_', 'Short weekday name'),
 ('fmt_', 'Date format. Keep the {placeholders}; you may change the order'), ('type_', 'Kind of entry'),
 ('add_type_', 'Button'), ('added_type_', 'Short message after saving'), ('cat_', 'Category name (short)'),
 ('demo_', 'Example data shown before the user starts'), ('goaltype_', 'Goal type button (short)'),
 ('goal_', 'Savings goal screens'), ('cel_', 'Celebration screen when a goal reaches 25/50/75/100%'),
 ('hero_', 'Big green box at the top of the Overview'), ('key_', 'Small colour legend'),
 ('ins_', 'Monthly tips on the Statistics page'), ('whatif_', '"What if" box on the Statistics page'),
 ('sent_', '"Sent home" money'), ('payday_', 'Payday screen: save for the goal before spending'),
 ('psf_', 'Payday screen when there is no goal'), ('bill', 'Fixed monthly bills'), ('pace_', 'Goal card'),
 ('dur_', 'Time length. {n} is a number'), ('drive_', 'Google Drive backup (Plan page)'),
 ('backup_', 'Backup (Plan page)'), ('restore_', 'Restoring a backup'), ('file_', 'Backup file'),
 ('import_', 'Importing a backup file'), ('copies_', 'Copies saved before a restore'),
 ('err_', 'Error message'), ('pro_', 'Paid "Pro" screen (hidden for now, still please translate)'),
 ('pdf_', 'PDF report (Pro)'), ('theme', 'Colour themes (Pro)'), ('native_', 'Android system screen title'),
 ('csv_', 'Column title in the exported spreadsheet'), ('lang_', 'Language picker')]
def context(k):
    note = next((c for p, c in CONTEXT if k.startswith(p)), '')
    if k.endswith('_1'): note = (note + ' — ' if note else '') + 'Singular form (when the number is 1). Leave empty if your language does not need it'
    return note

def main():
    en = L.load('en'); tr = {c: L.load(c) for c in ['bn', 'ml', 'tl']}
    out = os.path.join(os.path.dirname(__file__), '..', 'translations', 'translation-review.csv')
    with open(out, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['key', 'English', 'Bangla', 'Malayalam', 'Tagalog', 'Bangla comments', 'Malayalam comments', 'Tagalog comments', 'Where it appears'])
        for k, v in en.items():
            if k == '_dir': continue
            w.writerow([k, v, tr['bn'].get(k, ''), tr['ml'].get(k, ''), tr['tl'].get(k, ''), '', '', '', context(k)])
    print('Wrote', os.path.normpath(out), len(en) - 1, 'rows')
if __name__ == '__main__': main()
