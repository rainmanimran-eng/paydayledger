"""Shared helpers: read/write the i18n/*.js string files (JSON object inside I18N_ADD(...))."""
import json, re, os, collections
I18N_DIR = os.path.join(os.path.dirname(__file__), '..', 'app', 'src', 'main', 'assets', 'i18n')
LANGS = ['en', 'bn', 'ml', 'tl']
def load(code):
    s = open(os.path.join(I18N_DIR, code + '.js'), encoding='utf-8').read()
    body = s[s.index('{'): s.rindex('}') + 1]
    return json.loads(body, object_pairs_hook=collections.OrderedDict)
def save(code, d):
    with open(os.path.join(I18N_DIR, code + '.js'), 'w', encoding='utf-8') as f:
        f.write('I18N_ADD("%s", ' % code + json.dumps(d, ensure_ascii=False, indent=2) + ');\n')
def placeholders(s):
    return sorted(set(re.findall(r'\{(\w+)\}', s or '')))
