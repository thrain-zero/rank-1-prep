/* Helpers for the checks of the mathematics questions. They read a question the way a student sees it: its words, its tables and its pictures. */
const L = require('./ga-lib.js'), { K, G, assert, strip, text, upto, S, perms, prod, subs, uniq, svgs, el } = L;
for (const f of ['core', 'logic', 'sets', 'algebra', 'count', 'graph']) require(`${G}/js/dm-${f}.js`);
const js = t => t.replace(/−/g, '-'), R = n => Array.from({ length: n }, (_, i) => i), J = a => JSON.stringify(a);
/* what is right and what is not: exactly the marked options pass f */
const mark = (q, f, id = '') => { const ok = q.o.map((o, i) => f(strip(o), o, i) ? i : -1).filter(i => i >= 0); assert.deepStrictEqual(ok, [].concat(q.a), `${id} ${text(q)} | ${q.o.map(strip).join(' | ')} | right: ${ok}, marked: ${q.a}`); };
const NUMB = o => { let s = js(strip(o)).replace(/×|·/g, '*').replace(/÷/g, '/').replace(/\^\(/g, '**(').replace(/(\d)²/g, '$1**2').replace(/(\d)³/g, '$1**3').replace(/(\d+)!/g, 'fac($1)').replace(/C\(/g, 'C('); if (!/^(?:fac|C|[-+*/().,\d\s])+$/.test(s)) return NaN; try { return Function('fac', 'C', 'return ' + s)(fac, C); } catch { return NaN; } };
const fac = n => S([1]) && upto(n).reduce((a, b) => a * b, 1), C = (n, k) => k < 0 || k > n ? 0 : Math.round(upto(k).reduce((a, i) => a * (n - k + i) / i, 1)), gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
/* the answer is the number v, typed or chosen */
const num = (q, v) => { assert.ok(Number.isFinite(v), 'no value: ' + text(q)); if (q.k === 'nat') return assert.ok(Math.abs(q.a - v) < 1e-9, `${text(q)} | is ${q.a}, should be ${v}`); mark(q, (_, o) => { const x = NUMB(o); assert.ok(!Number.isNaN(x), 'cannot read ' + o); return Math.abs(x - v) < 1e-9 * Math.max(1, Math.abs(v)); }, 'should be ' + v + ':'); };
const say = (q, t) => mark(q, o => o === String(t), `should be “${t}”:`), all = (t, re) => [...t.matchAll(re)], one = (t, re) => { const m = t.match(re); assert.ok(m, `${re} is not in: ${t}`); return m; };

/* ---- formulas become a line of JavaScript. Values are true and false, and for them → is ≤ ---- */
const unitEnd = (s, i) => { while (s[i] === '!' || s[i] === ' ') i++; while (/[\w.]/.test(s[i] || '')) i++; if (s[i] === '(') { let d = 0; do { if (s[i] === '(') d++; if (s[i] === ')') d--; i++; assert.ok(i <= s.length, 'brackets: ' + s); } while (d); } return i; };
const toJS = src => {
  let s = src.replace(/([a-z]) = ([a-z])/g, '($1===$2)').replace(/([a-z]) ≠ ([a-z])/g, '($1!==$2)').replace(/\b([A-Z])\((\w)(?:, (\w))?\)/g, (_, P, a, b) => `M.${P}(${a}${b ? ',' + b : ''})`).replace(/(?<![\w.(])([p-s])(?![\w(])|(?<=\()([p-s])(?![\w(,])/g, (_, a, b) => 'v.' + (a || b)).replace(/\bT\b(?!\()/g, 'true').replace(/\bF\b(?!\()/g, 'false').replace(/¬/g, '!').replace(/∧/g, '&&').replace(/∨/g, '||').replace(/→/g, '<=').replace(/↔/g, '===').replace(/⊕/g, '!==');
  for (let i; (i = Math.max(s.lastIndexOf('∀'), s.lastIndexOf('∃'))) >= 0;) { const x = s[i + 1], e = unitEnd(s, i + 2); s = `${s.slice(0, i)}D.${s[i] === '∀' ? 'every' : 'some'}(${x}=>(${s.slice(i + 2, e)}))${s.slice(e)}`; } return s;
};
const FC = {}, form = (src, free = []) => FC[src + free] ||= Function('v', 'M', 'D', ...free, 'return ' + toJS(src)), lets = (...f) => [...new Set(f.join(' ').match(/(?<!\w)[p-s](?![\w(])/g))].sort();
const rowsOf = V => prod(...V.map(() => [true, false])).map(r => Object.fromEntries(V.map((x, i) => [x, r[i]])));
const tab = (f, V) => rowsOf(V).map(v => +form(f)(v)).join(''), follows = (P, c) => rowsOf(lets(...P, c)).every(v => !P.every(x => form(x)(v)) || form(c)(v));
/* all worlds with 1 to n things. sig: the signs with their number of places, such as P1R2. Each world is a pair of M and the list of things */
const WO = {}, worlds = (sig, n) => WO[sig + '/' + n] ||= upto(n).flatMap(k => { const D = R(k), Z = sig.match(/[A-Z][12]/g) || []; return prod([0], ...Z.map(z => R(2 ** (z[1] === '1' ? k : k * k)).map(m => z[1] === '1' ? x => !!(m >> x & 1) : (x, y) => !!(m >> (x * k + y) & 1)))).map(f => [Object.fromEntries(Z.map((z, i) => [z[0], f[i + 1]])), D]); });
const signs = (...f) => [...new Set([...f.join(' ').matchAll(/([A-Z])\(\w(, )?/g)].map(m => m[1] + (m[2] ? 2 : 1)))].sort().join(''), size = sig => !/2/.test(sig) ? 2 ** (sig.length / 2) : sig.length < 6 ? 3 : 2;
const always = (f, fix) => { const s = signs(f); return worlds(s, fix || size(s)).every(([M, D]) => form(f)({}, M, D)); }, equal = (a, b) => always(`(${a}) ↔ (${b})`), gives = (a, b) => always(`(${a}) → (${b})`);

/* ---- tables and pictures ---- */
const cellsOf = h => [...String(h).matchAll(/<tr[^>]*>(.*?)<\/tr>/g)].map(r => [...r[1].matchAll(/<t[dh][^>]*>(.*?)<\/t[dh]>/g)].map(c => strip(c[1])));
/* a drawing of points and lines: names, places, and for each line the two points at its ends. Arrows: first the start */
const pic = h => { const s = svgs(h)[0]; assert.ok(s, 'no picture'); const E = el(s), P = E.filter(e => e.t === 'circle').map(e => ({ x: e.cx, y: e.cy, r: e.r })), T = E.filter(e => e.t === 'text'); P.forEach((p, i) => { const t = T.find(t => Math.hypot(t.x - p.x, t.y - 5 - p.y) < 3); p.n = t ? t.s : '#' + i; }); const at = (x, y) => { let b = null, d = 1e9; P.forEach(p => { const z = Math.abs(Math.hypot(p.x - x, p.y - y) - p.r); if (z < d) { d = z; b = p; } }); assert.ok(d < 14, 'a line ends nowhere'); return b; };
  const Q = E.filter(e => /\bge\b/.test(e.class || '')).map(e => { if (e.t === 'path') { const [x, y] = e.d.match(/-?[\d.]+/g).map(Number), p = at(x, y); return [p.n, p.n]; } return [at(e.x1, e.y1).n, at(e.x2, e.y2).n]; }), dir = E.some(e => /\bga\b/.test(e.class || '')); const V = P.map(p => p.n); assert.strictEqual(new Set(V).size, V.length);
  /* the words for people who cannot see the picture must say the same */
  const a = s.match(/aria-label="([^"]*)"/)[1], m = a.match(/(?:Edges|Arrows|upper): (.*?)(?:\. |$)/); if (m && !V.some(v => v[0] === '#')) { const w = m[1] === 'none' ? [] : m[1].split(', ').map(x => x.split(/ to |-/)), k = E => E.map(([a, b]) => dir || /Hasse/.test(a) ? a + '>' + b : [a, b].sort().join('-')).sort().join(' '); assert.strictEqual(k(Q), k(w), 'picture and words differ'); }
  return { V, E: Q, P, dir, at: Object.fromEntries(P.map(p => [p.n, p])) }; };
const adj = g => { const A = Object.fromEntries(g.V.map(v => [v, new Set()])); g.E.forEach(([a, b]) => { A[a].add(b); if (!g.dir) A[b].add(a); }); return A; };
/* everything that can be reached from v, v itself only if there is a way back */
const reach = (A, v) => { const T = new Set(), go = x => A[x].forEach(y => { if (!T.has(y)) { T.add(y); go(y); } }); go(v); return T; };
module.exports = { ...L, js, R, J, mark, num, say, all, one, fac, C, gcd, NUMB, toJS, form, lets, rowsOf, tab, follows, worlds, signs, always, equal, gives, cellsOf, pic, adj, reach };
