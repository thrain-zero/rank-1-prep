/* Reads a question the way a person does: plain text, the numbers in it, and the value of an option. Nothing here uses the generator's own working. */
const SUP = { '²': '^(2)', '³': '^(3)' };
const text = h => h.replace(/<title>.*?<\/title>/g, '').replace(/<sup>(.*?)<\/sup>/g, '^($1)').replace(/<\/?(b|u|i)>/g, '').replace(/<[^>]+>/g, ' | ').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/\u00a0/g, ' ').replace(/−/g, '-').replace(/ (c?m)[²³]/g, ' $1').replace(/[²³]/g, c => SUP[c]).replace(/(\s*\|\s*)+/g, ' | ').trim();
const plainNum = s => { const f = s.trim().match(/^(\d+)\/(\d+)$/), m = s.trim().match(/^(\d[\d,]*(?:\.\d+)?)(?: (\d+)\/(\d+))?$/); if (f) return f[1] / f[2]; if (!m) return NaN; return (m[1] ? +m[1].replace(/,/g, '') : 0) + (m[2] ? m[2] / m[3] : 0); };
const NUM = /\d+\/\d+|\d[\d,]*(?:\.\d+)?(?: \d+\/\d+)?/g;
const nums = t => [...t.matchAll(NUM)].map(m => plainNum(m[0].replace(/,+$/, '')));
const val = o => { const t = text(o).replace(/\^\(\d\)/g, ''); if (/\d : \d/.test(t)) return t.split(' : ').map(Number); const m = t.match(NUM); return m ? (/^[^\d]*-/.test(t) ? -1 : 1) * plainNum(m[0].replace(/,+$/, '')) : t; };
let tol = 1e-6; const setTol = o => { tol = /\.\d\d(?!\d)/.test(o) ? .00501 : 1e-6; };
const eq = (a, b) => Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((x, i) => Math.abs(x * b[0] - b[i] * a[0]) < 1e-6 * Math.max(1, x * b[0])) : typeof a === 'number' && Math.abs(a - b) <= tol * (tol > 1e-5 ? 1 : Math.max(1, Math.abs(b)));
const gcd = (a, b) => b ? gcd(b, a % b) : a, lowest = r => r.reduce(gcd) === 1, rat = (v, ...r) => Array.isArray(v) && lowest(v) && eq(v, r);
const words = t => t.replace(/\btwice\b/g, '2 times').replace(/\bthree times\b/g, '3 times').replace(/\bfour times\b/g, '4 times').replace(/\bfive times\b/g, '5 times');
/* an arithmetic line, turned into a number; ? is given a value */
function calc(s, v) {
  let t = s.replace(/=\s*\?\s*$/, '').replace(/(\d+)% of/g, '$1/100*').replace(/(\d+\.\d+)% of/g, '$1/100*').replace(/\?% of/g, '(?)/100*').replace(/ of /g, '*').replace(/(\d+) (\d+)\/(\d+)/g, '($1+$2/$3)').replace(/(\d),(?=\d)/g, '$1').replace(/×/g, '*').replace(/÷/g, '/').replace(/∛(\d+)/g, 'Math.cbrt($1)').replace(/(\d)√/g, '$1*√').replace(/√(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)').replace(/√\(/g, 'Math.sqrt(').replace(/\^/g, '**').replace(/\?/g, `(${v})`);
  if (!/^[\d\s+\-*/().Mathsqrcb]*$/.test(t)) throw Error('cannot read: ' + s + ' as ' + t); return Function('return ' + t)();
}
/* real roots of an equation in x or y, of degree 1 to 3 */
function roots(line) {
  const f = z => { const t = line.replace(/[xy]\^\(3\)/g, '*Z*Z*Z').replace(/[xy]\^\(2\)/g, '*Z*Z').replace(/[xy]/g, '*Z').replace(/(\d),(?=\d)/g, '$1').replace(/√(\d+)/g, 'R($1)').replace(/(\d)R/g, '$1*R').replace(/(^|[=+\-(]\s*)\*/g, '$1').split('='); return Function('Z', 'R', `return (${t[0]})-(${t[1]})`)(z, Math.sqrt); };
  const c = f(0); if (/\^\(3\)/.test(line)) { const a = (f(1) - f(-1)) / 2; if (Math.abs(f(2) - (8 * a + c)) > 1e-6) throw Error('cubic: ' + line); return [Math.cbrt(-c / a)]; }
  const a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2; if (Math.abs(a) < 1e-9) return [-c / b]; const d = b * b - 4 * a * c; if (d < -1e-6) return []; const s = Math.sqrt(Math.max(0, d)); return [(-b - s) / 2 / a, (-b + s) / 2 / a];
}
const relation = (X, Y) => { const D = X.flatMap(x => Y.map(y => Math.abs(x - y) < 1e-6 ? 0 : x - y)), a = f => D.every(f); return a(d => d === 0) ? '=' : a(d => d > 0) ? '>' : a(d => d < 0) ? '<' : a(d => d >= 0) ? '≥' : a(d => d <= 0) ? '≤' : 'none'; };
const relOf = o => { const t = text(o); return /=|equal/i.test(t) && /no relation|cannot/i.test(t) || /no relation|cannot/i.test(t) ? 'none' : (t.match(/[<>=≥≤]/) || ['none'])[0]; };
module.exports = { text, nums, val, setTol, eq, rat, gcd, words, calc, roots, relation, relOf, NUM };
