/* General aptitude: what its question makers share. In the official CS papers of 2022 to 2026 all ten aptitude questions are "choose one", so nearly every question here is too. */
(function (root) {
'use strict';
const K = root.K || require('./core.js'), { int, pick, shuf, neg, mcq, p } = K;
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }, round = (x, d = 2) => Math.round((x + Number.EPSILON) * 10 ** d) / 10 ** d;
const show = (x, d = 2) => neg(String(round(x, d))), rs = x => '₹' + show(x), F = (a, b) => { const g = gcd(a, b), n = a / g, m = b / g; return [a / b, m === 1 ? neg(n) : `${neg(n)}/${m}`]; }; // F: a fraction in lowest terms, as [value, text]
/* one value with three wrong ones, smallest first. n and the wrong values are numbers or [value, text]. f writes a number, w holds typical slips, best first */
function A(q, n, w, e, x = {}) {
  const { f = show, min = 0, ...rest } = x, val = y => Array.isArray(y) ? y[0] : y, txt = y => Array.isArray(y) ? y[1] : f(y), v = val(n); if (!Number.isFinite(v)) return null;
  const o = [[v, txt(n)]], ok = y => Number.isFinite(val(y)) && val(y) >= min && Math.abs(val(y) - v) > 1e-9 && !o.some(z => z[1] === txt(y) || Math.abs(z[0] - val(y)) < 1e-9);
  for (const y of w) if (o.length < 4 && ok(y)) o.push([val(y), txt(y)]);
  if (o.length < 4 && !Array.isArray(n)) { const st = Number.isInteger(v) ? Math.max(1, Math.round(Math.abs(v) / 12)) : round(Math.max(Math.abs(v) / 10, .01), 2); for (const k of shuf([1, -1, 2, -2, 3, -3]).concat(4, 5, 6)) if (o.length < 4 && ok(round(v + k * st, 6))) o.push([v + k * st, f(round(v + k * st, 6))]); }
  if (o.length < 4) return null; const s = o.slice().sort((a, b) => a[0] - b[0]); return { k: 'mcq', q, o: s.map(y => y[1]), a: s.findIndex(y => y[0] === v), e, ...rest };
}
/* a question from a list of written items. id tells the drill which item it was, so that one round never asks it twice */
const bank = (name, items, make) => l => { const i = int(0, items.length - 1), q = make(items[i], l, i); if (q) { q.id = name + '#' + i; q.raw = { z: 'bank', b: name, i, ...q.raw }; } return q; };
const BANKS = {}, fromBank = (name, items, make) => { BANKS[name] = items; return bank(name, items, make); };
/* the usual written item: [question or sentence, right, [wrong, wrong, wrong], why] */
const item = (ask, st = false) => ([s, r, w, e]) => st ? mcq(ask, r, w, p(e), { s: `<p class="st">${s}</p>` }) : mcq(s, r, w, p(e));
const L4 = 'PQRS', and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
/* four statements, some of them right: which ones? T: lists of [right version, wrong version, why] */
function which(T, ask) {
  const t = K.some(T, 4), n = pick([1, 2, 2, 3]), on = K.some([0, 1, 2, 3], n).sort(), name = a => `Only ${and(a.map(i => L4[i]))}`, all = []; for (let m = 1; m < 15; m++) all.push([0, 1, 2, 3].filter(i => m >> i & 1));
  const far = a => a.filter(i => !on.includes(i)).length + on.filter(i => !a.includes(i)).length, near = shuf(all.filter(a => far(a) > 0 && a.length < 4)).sort((a, b) => far(a) - far(b)), w = [near[0], ...K.some(near.slice(1, 7), 2)];
  return mcq(ask, name(on), w.map(name), t.map((x, i) => `<p><b>${L4[i]}</b> is ${on.includes(i) ? 'right' : `wrong. Better: “${x[0]}”`} ${x[2]}</p>`).join(''), { s: `<div class="pqr">${t.map((x, i) => `<p><b>${L4[i]}.</b> ${on.includes(i) ? x[0] : x[1]}</p>`).join('')}</div>`, raw: { z: 'which', on, n: t.map(x => T.indexOf(x)) } });
}
Object.assign(K, { A, F, gcd, round, show, rs, fromBank, BANKS, item, which, and, PQ: L4 }); if (typeof module !== 'undefined' && module) module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
