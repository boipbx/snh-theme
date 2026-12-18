// Klaviyo prices with a thousands comma ("Rs 8,499"), built only from filters Klaviyo documents in its filter glossary
// (floatformat, length, slice) and an if with a filter in the condition (as in Klaviyo's own if example). The value is
// rounded to a whole number first (floatformat:0, a string), then cut into groups of three with slice. Works up to
// 999,999,999; an empty value prints nothing, as before. Klaviyo does not document floatformat:"0g" (Django's grouping
// option, which also depends on the locale), so it is not used. Tested in Django 6.1 (DECISIONS-V2.md D30).
//   expand: in a Klaviyo template, every "Rs {{ X|floatformat:0 }}" becomes "Rs " + the block below for X.
//   collapse: turns the block back into {{ X|floatformat:0 }}, so the variable gate compares the same variables as v1.
const block = (x) => { const v = `${x}|floatformat:0`; return `{% if ${v}|length > 6 %}{{ ${v}|slice:':-6' }},{{ ${v}|slice:'-6:-3' }},{{ ${v}|slice:'-3:' }}{% elif ${v}|length > 3 %}{{ ${v}|slice:':-3' }},{{ ${v}|slice:'-3:' }}{% else %}{{ ${v} }}{% endif %}`; };
const expand = (html) => html.replace(/Rs \{\{ ([^{}]+?)\|floatformat:0 \}\}/g, (m, x) => 'Rs ' + block(x));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const collapse = (html) => html.replace(/\{% if ([^{}]+?)\|floatformat:0\|length > 6 %\}[\s\S]*?\{% endif %\}/g, (m, x) => (m === block(x) ? `{{ ${x}|floatformat:0 }}` : m));
const count = (html) => (html.match(new RegExp(esc("|length > 6 %}"), 'g')) || []).length;
module.exports = { block, expand, collapse, count };
