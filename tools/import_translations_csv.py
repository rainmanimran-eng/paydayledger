#!/usr/bin/env python3
"""Update the app's string files from a corrected translation-review.csv.
Run:  python3 tools/import_translations_csv.py path/to/translation-review.csv
- Only non-empty cells are used; an empty cell keeps the current text (English is used if none exists).
- Rows where {placeholders} don't match English are skipped and listed, so a typo can't break the app.
- All reviewer comments are printed so nothing gets missed.
- The English column is never changed by this script."""
import csv, os, sys
sys.path.insert(0, os.path.dirname(__file__)); import i18n_lib as L
COLS = {'bn': 'Bangla', 'ml': 'Malayalam', 'tl': 'Tagalog'}

def main(path):
    en = L.load('en'); files = {c: L.load(c) for c in COLS}
    changed = {c: 0 for c in COLS}; problems = []; comments = []
    with open(path, encoding='utf-8-sig', newline='') as f:
        for row in csv.DictReader(f):
            k = (row.get('key') or '').strip()
            if not k or k not in en: 
                if k: problems.append(f'unknown key "{k}" (skipped)')
                continue
            for c, col in COLS.items():
                note = (row.get(col + ' comments') or '').strip()
                if note: comments.append(f'[{col}] {k}: {note}')
                val = (row.get(col) or '').strip()
                if not val or val == files[c].get(k): continue
                if L.placeholders(val) != L.placeholders(en[k]):
                    problems.append(f'[{col}] {k}: placeholders {L.placeholders(val)} should be {L.placeholders(en[k])} (skipped)')
                    continue
                files[c][k] = val; changed[c] += 1
    for c in COLS: L.save(c, files[c])
    print('Updated:', ', '.join(f'{COLS[c]} {n}' for c, n in changed.items()))
    if problems: print('\nNeeds a look:\n  ' + '\n  '.join(problems))
    if comments: print('\nReviewer comments:\n  ' + '\n  '.join(comments))
if __name__ == '__main__':
    if len(sys.argv) != 2: sys.exit(__doc__)
    main(sys.argv[1])
