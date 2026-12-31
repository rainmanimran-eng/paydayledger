/* String registry. Each language file calls I18N_ADD(code, strings).
   Special keys in each file:  _name (language name in its own script), _dir ("ltr" or "rtl").
   To add a language later (Hindi, Nepali, Urdu): create i18n/<code>.js, add its <script> line in index.html,
   and add a column to translations/translation-review.csv. Urdu: set _dir to "rtl"; the layout already uses start/end. */
window.I18N = {order: [], langs: {}};
window.I18N_ADD = function (code, strings) {
  if (!I18N.langs[code]) I18N.order.push(code);
  I18N.langs[code] = strings;
};
