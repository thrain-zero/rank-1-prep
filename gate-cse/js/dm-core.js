/* Discrete mathematics: what its question makers share. Formulas, sets of pairs, small graphs, and questions made from lists of true and false statements. */
(function (root) {
'use strict';
const K = root.K || require('./core.js'), { int, pick, shuf, some, range, neg, mcq, msq, p, li, table, esc } = K;
const sum = a => a.reduce((x, y) => x + y, 0), fact = n => n < 2 ? 1 : n * fact(n - 1), C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }, gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }, lcm = (a, b) => a / gcd(a, b) * b;
const uniq = a => [...new Set(a)], subsets = a => range(2 ** a.length).map(m => a.filter((_, i) => m >> i & 1)), perms = a => a.length < 2 ? [a.slice()] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r]));
const fm = s => `<span class="fm">${esc(s)}</span>`, set = a => a.length ? `{${a.join(', ')}}` : '∅', and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1), pw = (b, e) => `${b}<sup>${e}</sup>`;
/* true and false statements about one topic: [statement, true or false, why]. Each question takes four of them */
const FACTS = {};
const facts = (name, ask, L, o = {}) => { FACTS[name] = L; return () => { const n = pick([1, 2, 2, 3]), T = L.filter(x => x[1]), N = L.filter(x => !x[1]); if (T.length < n || N.length < 4 - n) return null; const S = shuf([...some(T, n), ...some(N, 4 - n)]); return { k: 'msq', q: ask, o: S.map(x => x[0]), a: S.map((x, i) => x[1] ? i : -1).filter(i => i >= 0), e: S.map((x, i) => `<p><b>${'abcd'[i]}</b>: ${x[1] ? 'true' : 'false'}. ${x[2]}</p>`).join(''), raw: { z: 'facts', b: name, i: S.map(x => L.indexOf(x)) }, ...o }; }; };
/* one question from a list: [question, right, [wrong, wrong, wrong], why] */
const BANKD = {};
const items = (name, L, ask = '') => { BANKD[name] = L; return () => { const i = int(0, L.length - 1), [s, r, w, e] = L[i]; return mcq(ask || s, r, w, p(e), { ...(ask ? { s: `<p class="st">${s}</p>` } : {}), raw: { z: 'items', b: name, i } }); }; };

/* ---- formulas. A formula is written as text and read here: letters p, q, r; ¬ ∧ ∨ → ↔ ⊕; ∀x, ∃x bind the next unit; P(x), R(x, y), x = y, x ≠ y ---- */
function parse(src) {
  const T = src.match(/[∀∃][a-z]|[A-Z]\([a-z](?:, [a-z])*\)|[a-z] [=≠] [a-z]|[a-zTF]|[¬∧∨→↔⊕()]/g); let i = 0;
  const unit = () => { const t = T[i++]; if (t === '¬') return ['¬', unit()]; if (t === '(') { const e = expr(); if (T[i++] !== ')') throw Error('bracket in ' + src); return e; } if (/^[∀∃]/.test(t)) return [t[0], t[1], unit()]; if (/^[A-Z]\(/.test(t)) return { P: t[0], a: t.slice(2, -1).split(', ') }; if (/[=≠]/.test(t)) return [t[2], t[0], t[4]]; return t; };
  const expr = () => { let a = unit(); while (i < T.length && T[i] !== ')') { const op = T[i++], b = unit(); if (!'∧∨→↔⊕'.includes(op) || (T[i] && T[i] !== ')' && (T[i] !== op || '→'.includes(op)))) throw Error('brackets needed: ' + src); a = [op, a, b]; } return a; }; const e = expr(); if (i !== T.length) throw Error('cannot read ' + src); return e;
}
/* v: values of the letters. M: a model { n, P: [..], R: [[..]] } for formulas with quantifiers */
function ev(e, v, M) {
  if (typeof e === 'string') return e === 'T' ? true : e === 'F' ? false : v[e]; if (e.P) { const x = e.a.map(y => v[y]); return !!(x.length === 1 ? M[e.P][x[0]] : M[e.P][x[0]][x[1]]); }
  switch (e[0]) { case '¬': return !ev(e[1], v, M); case '∧': return ev(e[1], v, M) && ev(e[2], v, M); case '∨': return ev(e[1], v, M) || ev(e[2], v, M); case '→': return !ev(e[1], v, M) || ev(e[2], v, M); case '↔': return ev(e[1], v, M) === ev(e[2], v, M); case '⊕': return ev(e[1], v, M) !== ev(e[2], v, M); case '=': return v[e[1]] === v[e[2]]; case '≠': return v[e[1]] !== v[e[2]]; case '∀': return range(M.n).every(x => ev(e[2], { ...v, [e[1]]: x }, M)); case '∃': return range(M.n).some(x => ev(e[2], { ...v, [e[1]]: x }, M)); }
}
const bin = e => Array.isArray(e) && '∧∨→↔⊕'.includes(e[0]), sh = (e, top = true) => typeof e === 'string' ? e : e.P ? `${e.P}(${e.a.join(', ')})` : e[0] === '¬' ? '¬' + sh(e[1], false) : e[0] === '∀' || e[0] === '∃' ? `${e[0]}${e[1]} ${sh(e[2], false)}` : e[0] === '=' || e[0] === '≠' ? `${e[1]} ${e[0]} ${e[2]}` : (s => top ? s : `(${s})`)(`${sh(e[1], false)} ${e[0]} ${sh(e[2], false)}`);
const rows = V => range(2 ** V.length).map(m => Object.fromEntries(V.map((x, i) => [x, !(m >> (V.length - 1 - i) & 1)]))), tt = (e, V) => rows(V).map(v => ev(e, v)), letters = e => typeof e === 'string' ? (/[TF]/.test(e) ? [] : [e]) : uniq(e.slice(1).flatMap(letters));
const kids = e => typeof e === 'string' ? [] : [...e.slice(1).flatMap(kids), e], TV = b => b ? 'T' : 'F';
/* the truth table with a column for every part */
const ttab = (e, V, o = {}) => { const S = [...new Map(kids(e).map(x => [sh(x), x])).values()].slice(-(o.max || 5)), R = rows(V); return table([...V, ...S.map(x => fm(sh(x)))], R.map(v => [...V.map(x => TV(v[x])), ...S.map(x => x === S.at(-1) ? `<b>${TV(ev(x, v))}</b>` : TV(ev(x, v)))])); };
/* a random formula. d: how deep, V: letters, ops */
const rf = (d, V, ops = ['∧', '∨', '→']) => { const lit = () => { const x = pick(V); return int(0, 2) ? x : ['¬', x]; }; if (!d) return lit(); const e = [pick(ops), rf(int(0, d - 1), V, ops), rf(d - 1, V, ops)], f = int(0, 1) ? e : [e[0], e[2], e[1]]; return int(0, 5) ? f : ['¬', f]; };
const dull = e => typeof e !== 'string' && !e.P && (bin(e) && (sh(e[1]) === sh(e[2]) || sh(['¬', e[1]]) === sh(e[2]) || sh(['¬', e[2]]) === sh(e[1])) || e[0] === '¬' && e[1][0] === '¬' || e.slice(1).some(x => typeof x !== 'string' && dull(x)));
const goodF = (d, V, ops, all = true) => K.until(() => { const e = rf(d, V, ops); return !dull(e) && (!all || letters(e).length === V.length) && e; });
/* all models with n elements for the given signs, such as { P: 1, R: 2 } */
function models(n, sig) { let L = [{ n }]; for (const s in sig) { const k = sig[s] === 1 ? n : n * n; if (L.length * 2 ** k > 70000) throw Error('too many models'); L = L.flatMap(M => range(2 ** k).map(m => ({ ...M, [s]: sig[s] === 1 ? range(n).map(i => m >> i & 1) : range(n).map(i => range(n).map(j => m >> (i * n + j) & 1)) }))); } return L; }
const MOD = {}, modelsOf = (sig, max) => MOD[JSON.stringify(sig) + max] ||= range(max, 1).flatMap(n => models(n, sig));
const same = (a, b, sig, max = 2) => { a = parse(a); b = parse(b); return modelsOf(sig, max).every(M => ev(a, {}, M) === ev(b, {}, M)); }, entails = (a, b, sig, max = 2) => { a = parse(a); b = parse(b); return modelsOf(sig, max).every(M => !ev(a, {}, M) || ev(b, {}, M)); };

/* ---- relations on a small set, as a table of 0 and 1 ---- */
const mat = (R, names, o = {}) => { const n = R.length; return `<div class="tb"><table class="tt gr"><tr><th>${o.t || ''}</th>${range(R[0].length).map(j => `<th>${(o.cols || names)[j]}</th>`).join('')}</tr>${R.map((r, i) => `<tr><th>${names[i]}</th>${r.map((x, j) => `<td class="${o.hi && o.hi(i, j) ? 'yes' : ''}">${x === true ? 1 : x === false ? 0 : x}</td>`).join('')}</tr>`).join('')}</table></div>`; };
const pairs = (R, N) => R.flatMap((r, i) => r.map((x, j) => x ? `(${N[i]}, ${N[j]})` : '').filter(Boolean)), zero = n => range(n).map(() => range(n).map(() => 0));
/* a drawing with points at given places. g: { P: { name: [x, y] in pixels }, E: [[a, b]] }. o.dir arrows, o.hi, o.on, o.r radius, o.lab: other labels, o.col: { point: 0..3 } */
function gsvg(g, o = {}) {
  const r = o.r ?? 15, V = Object.keys(g.P), xs = V.map(v => g.P[v][0]), ys = V.map(v => g.P[v][1]), pad = r + 8 + (o.dir ? 14 : 0), x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, W = Math.max(...xs) - x0 + pad, H = Math.max(...ys) - y0 + pad, X = v => g.P[v][0] - x0, Y = v => g.P[v][1] - y0, on = o.on || [], n1 = x => Math.round(x * 10) / 10, isOn = (a, b) => on.includes(a + b) || (!o.dir && on.includes(b + a));
  const E = g.E.map(([a, b]) => {
    const c = isOn(a, b) ? ' on' : ''; if (a === b) { const ax = X(a), ay = Y(a); return `<path d="M${n1(ax - 7)} ${n1(ay - r + 2)}C${n1(ax - 22)} ${n1(ay - r - 24)} ${n1(ax + 22)} ${n1(ay - r - 24)} ${n1(ax + 7)} ${n1(ay - r + 1)}" class="ge${c}" style="fill:none"/>` + (o.dir ? `<path d="M${n1(ax + 6)} ${n1(ay - r + 3)}l1 -11l8 6z" class="ga${c}"/>` : ''); }
    let x1 = X(a), y1 = Y(a), x2 = X(b), y2 = Y(b); const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, two = o.dir && g.E.some(e => e[0] === b && e[1] === a), s = two ? 5 : 0; x1 -= uy * s; x2 -= uy * s; y1 += ux * s; y2 += ux * s; const ex = x2 - ux * (r + 2), ey = y2 - uy * (r + 2);
    return `<line x1="${n1(x1 + ux * r)}" y1="${n1(y1 + uy * r)}" x2="${n1(o.dir ? ex - ux * 6 : x2 - ux * r)}" y2="${n1(o.dir ? ey - uy * 6 : y2 - uy * r)}" class="ge${c}"/>` + (o.dir ? `<path d="M${n1(ex)} ${n1(ey)}L${n1(ex - ux * 11 - uy * 5)} ${n1(ey - uy * 11 + ux * 5)}L${n1(ex - ux * 11 + uy * 5)} ${n1(ey - uy * 11 - ux * 5)}z" class="ga${c}"/>` : ''); }).join('');
  const N = V.map(v => { const hot = (o.hi || []).includes(v), t = o.lab ? o.lab[v] ?? '' : v, k = o.col && o.col[v] !== undefined ? ' k' + o.col[v] : ''; return `<circle cx="${n1(X(v))}" cy="${n1(Y(v))}" r="${r}" class="nd2${hot ? ' hot' : ''}${k}"/>` + (r > 8 ? `<text x="${n1(X(v))}" y="${n1(Y(v) + 5)}" text-anchor="middle" class="${hot || k ? 'nh' : ''}" ${String(t).length > 2 ? 'style="font-size:12px"' : ''}>${esc(t)}</text>` : ''); }).join('');
  return `<svg class="fig pic dmg" style="max-width:${Math.round(W * (o.z || 1.15))}px" viewBox="0 0 ${n1(W)} ${n1(H)}" role="img" aria-label="${esc(o.aria || `${o.dir ? 'Directed graph' : 'Graph'}. ${o.what || 'Vertices'}: ${V.join(', ')}. ${o.dir ? 'Arrows' : 'Edges'}: ${g.E.map(([a, b]) => a + (o.dir ? ' to ' : '-') + b).join(', ') || 'none'}`)}">${E}${N}</svg>`;
}
/* n points on a circle, the first one on top */
const ring = (V, R = 82, turn = 0) => Object.fromEntries(V.map((v, i) => [v, [Math.round(R * Math.sin(2 * Math.PI * (i + turn) / V.length)), Math.round(-R * Math.cos(2 * Math.PI * (i + turn) / V.length))]]));
K.gcd ||= gcd; K.and ||= and;
Object.assign(K, { sum, fact, C, lcm, uniq, subsets, perms, fm, set, pw, FACTS, facts, BANKD, items, parse, ev, sh, rows, tt, letters, kids, TV, ttab, rf, dull, goodF, modelsOf, same, entails, mat, pairs, zero, gsvg, ring, bin }); if (typeof module !== 'undefined' && module) module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
