/* The question kit: a seeded random source, the three GATE question types, and drawings used in questions and answers.
   A question is built from a seed, so the same key always gives the same question.
   { t: stop, l: level, k: 'mcq' | 'msq' | 'nat', q: question, s: stem html, o: options, a: answer, e: explanation, raw: data for the tests }
   a is an option number (mcq), a list of option numbers (msq) or a number (nat; tol is the error allowed). */
(function (root) {
'use strict';
let state = 1;
const seed = s => { state = (s >>> 0) || 1; };
const rnd = () => { state = (state + 0x6D2B79F5) | 0; let t = Math.imul(state ^ (state >>> 15), 1 | state); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[int(0, a.length - 1)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const some = (a, n) => shuf(a).slice(0, n), range = (n, from = 0) => Array.from({ length: n }, (_, i) => i + from);
const until = f => { for (let i = 0; i < 5000; i++) { const x = f(); if (x) return x; } throw Error('no question found'); };
const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), neg = x => String(x).replace(/^-/, '−');

/* ---- text blocks ---- */
const code = src => `<pre class="code" tabindex="0"><code>${esc(src)}</code></pre>`, c = x => `<code>${esc(x)}</code>`;
const li = a => '<ul>' + a.map(x => `<li>${x}</li>`).join('') + '</ul>', p = (...a) => a.filter(Boolean).map(x => `<p>${x}</p>`).join('');
const table = (head, rows) => `<div class="tb"><table class="tt"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
const cut = (rows, n = 9) => rows.length <= n ? rows : [...rows.slice(0, n - 2), rows[0].map(() => '…'), rows.at(-1)];
const pow = (b, e) => `${b}<sup>${e}</sup>`;
/* a whole C program, exactly as shown and exactly as the tests compile it */
const prog = (body, pre = '', inc = ['stdio.h']) => inc.map(i => `#include <${i}>\n`).join('') + '\n' + (pre ? pre.trim() + '\n\n' : '') + 'int main(void) {\n' + body.trim().split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n    return 0;\n}';

/* ---- question types ---- */
function mcq(q, right, wrong, e, x = {}) { right = String(right); const w = [...new Set(wrong.map(String))].filter(y => y !== right).slice(0, 3); if (w.length < 3) return null; const o = shuf([right, ...w]); return { k: 'mcq', q, o, a: o.indexOf(right), e, ...x }; }
function msq(q, yes, no, e, x = {}) { yes = [...new Set(yes)]; no = [...new Set(no)].filter(y => !yes.includes(y)); if (!yes.length || yes.length + no.length < 4) return null; const lo = Math.max(1, 4 - no.length), hi = Math.min(yes.length, 4), n = int(lo, hi === 4 && no.length ? 3 : hi), Y = some(yes, n), o = shuf([...Y, ...some(no, 4 - n)]); return { k: 'msq', q, o, a: o.map((y, i) => Y.includes(y) ? i : -1).filter(i => i >= 0), e, ...x }; }
const nat = (q, n, e, x = {}) => Number.isFinite(n) ? { k: 'nat', q, a: n, tol: 0, e, ...x } : null;
/* one whole number: typed most of the time, with options now and then. w: tempting wrong values, best first */
function num(l, q, n, e, x = {}) {
  if (!Number.isFinite(n)) return null; const { w = [], min = 0, ...rest } = x; if (rnd() < (l === 1 ? .35 : .7)) return nat(q, n, e, rest);
  const st = Math.abs(n) >= 100 ? Math.max(1, Math.round(Math.abs(n) / 20)) : 1, all = [...w.slice(0, 3), ...shuf([n + st, n - st, n + 2 * st, n - 2 * st, n + 3 * st])].filter(y => Number.isFinite(y) && y >= min && y !== n);
  const m = mcq(q, neg(n), all.map(neg), e, rest); if (m) { const v = m.o.map(y => +y.replace('−', '-')), r = m.a, s = v.map((y, i) => [y, i]).sort((a, b) => a[0] - b[0]); m.o = s.map(y => neg(y[0])); m.a = s.findIndex(y => y[1] === r); } return m;
}
/* what a program prints. o.nat: the output is one whole number */
function prints(l, src, out, e, x = {}) {
  out = String(out); const q = 'What does this program print?', y = { s: code(src), raw: { c: src, out }, ...x }, { w = [], ...rest } = y;
  if (/^-?\d+$/.test(out) && !x.txt) return num(l, q, +out, e, { min: -1e9, ...rest, w: w.map(Number) }); delete rest.txt; return mcq(q, esc(out), w.map(esc), e, rest);
}
/* GEN[stop](level). TIER keeps the separate kinds of question, so that the tests can reach each of them */
const GEN = {}, TIER = {};
function def(t, ...tiers) { TIER[t] = tiers; GEN[t] = (l, v) => { const f = v === undefined ? pick(tiers[l - 1]) : tiers[l - 1][v]; const q = until(() => f(l)); q.t = t; q.l = l; return q; }; }

/* ---- drawings ---- */
/* tree: nodes { v, l, r }; lab(node) gives the text. A missing child leaves its side empty */
function treeSVG(t, o = {}) {
  if (!t) return '<p class="say">The tree is empty.</p>'; let x = 0, dep = 0; const N = [], E = [];
  (function go(n, d, up) { if (!n) return null; const me = { n, d }; go(n.l, d + 1, me); me.x = x++; N.push(me); dep = Math.max(dep, d); if (up) E.push([up, me]); go(n.r, d + 1, me); })(t, 0, null);
  const dx = Math.min(46, 460 / Math.max(N.length, 1)), W = Math.max(150, dx * N.length + 14), off = (W - dx * N.length) / 2, X = m => off + dx * (m.x + .5), Y = m => 26 + m.d * 54, R = Math.min(17, dx * .6), hi = o.hi || [];
  return `<svg class="fig pic" style="max-width:${Math.round(W * 1.15)}px" viewBox="0 0 ${W} ${52 + dep * 54}" role="img" aria-label="${esc(o.aria || 'Tree: ' + treeText(t))}">` + E.map(([a, b]) => `<line x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}" class="ln"/>`).join('') + N.map(m => `<circle cx="${X(m)}" cy="${Y(m)}" r="${R}" class="nd2 ${hi.includes(m.n.v) || hi.includes(m.n) ? 'hot' : ''} ${o.done && o.done.includes(m.n.v) ? 'dn' : ''}"/><text x="${X(m)}" y="${Y(m) + 5}" text-anchor="middle" class="${hi.includes(m.n.v) || hi.includes(m.n) ? 'nh' : ''}" ${String(m.n.v).length > 3 ? 'style="font-size:11.5px"' : ''}>${esc(m.n.v)}</text>`).join('') + '</svg>';
}
const treeText = t => !t ? '-' : !t.l && !t.r ? String(t.v) : `${t.v}(${treeText(t.l)}, ${treeText(t.r)})`;
/* graph: { P: { A: [x, y] }, E: [[a, b, w]], dir } on a small grid */
function graphSVG(g, o = {}) {
  const k = 78, X = v => 34 + g.P[v][0] * k, Y = v => 30 + g.P[v][1] * k * .82, V = Object.keys(g.P), W = 68 + Math.max(...V.map(v => g.P[v][0])) * k, H = 60 + Math.max(...V.map(v => g.P[v][1])) * k * .82, on = o.on || [], hi = o.hi || [], dn = o.done || [], isOn = ([a, b]) => on.includes(a + b) || (!g.dir && on.includes(b + a));
  const lines = g.E.map(e => { const [a, b, w] = e, x1 = X(a), y1 = Y(a), x2 = X(b), y2 = Y(b), L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, q = isOn(e), at = .5, mx = x1 + (x2 - x1) * at, my = y1 + (y2 - y1) * at, ex = x2 - ux * 17, ey = y2 - uy * 17;
    return `<line x1="${x1}" y1="${y1}" x2="${g.dir ? ex - ux * 6 : x2}" y2="${g.dir ? ey - uy * 6 : y2}" class="ge ${q ? 'on' : ''}"/>` + (g.dir ? `<path d="M${ex} ${ey}L${ex - ux * 11 - uy * 6} ${ey - uy * 11 + ux * 6}L${ex - ux * 11 + uy * 6} ${ey - uy * 11 - ux * 6}z" class="ga ${q ? 'on' : ''}"/>` : '') + (w === undefined ? '' : `<rect x="${mx - (String(w).length > 1 ? 11 : 8)}" y="${my - 10}" width="${String(w).length > 1 ? 22 : 16}" height="19" rx="4" class="gw"/><text x="${mx}" y="${my + 5}" text-anchor="middle" class="gt2">${neg(w)}</text>`); }).join('');
  return `<svg class="fig pic" style="max-width:${Math.round(W * 1.25)}px" viewBox="0 0 ${W} ${H}" role="img" aria-label="${g.dir ? 'Directed graph' : 'Graph'}. Edges: ${g.E.map(([a, b, w]) => `${a}${g.dir ? ' to ' : '-'}${b}${w === undefined ? '' : ' ' + w}`).join(', ')}">${lines}${V.map(v => `<circle cx="${X(v)}" cy="${Y(v)}" r="16" class="nd2 ${hi.includes(v) ? 'hot' : dn.includes(v) ? 'dn' : ''}"/><text x="${X(v)}" y="${Y(v) + 5}" text-anchor="middle" class="${hi.includes(v) ? 'nh' : ''}">${v}</text>`).join('')}</svg>`;
}
/* a row of boxes. o.hi: lit, o.dim: faded, o.lab: { index: 'lo' }, o.idx: show the index, o.top: text above each box */
const cells = (a, o = {}) => `<div class="cells">${a.map((x, i) => `<span class="${(o.hi || []).includes(i) ? 'hot' : ''} ${(o.dim || []).includes(i) ? 'dim' : ''}">${o.top ? `<small>${o.top[i]}</small>` : ''}<b>${x === null || x === undefined || x === '' ? '&nbsp;' : esc(x)}</b>${o.idx === false ? '' : `<small>${i + (o.from || 0)}</small>`}${o.lab ? `<em>${o.lab[i] || '&nbsp;'}</em>` : ''}</span>`).join('')}</div>`;

const api = { seed, rnd, int, pick, shuf, some, range, until, esc, neg, code, c, li, p, table, cut, pow, prog, mcq, msq, nat, num, prints, GEN, TIER, def, treeSVG, treeText, graphSVG, cells };
root.K = api; if (typeof module !== 'undefined' && module) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
