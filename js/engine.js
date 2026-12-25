/* Question engine. Every generator builds a question AND works out its answer by logic,
   so practice never runs out. Question = {t,l,s?,q,o,a,e}: topic, level, shared stem, text, options, answer index, why. */
(function (root) {
'use strict';
/* ---------- random helpers ---------- */
let rnd = Math.random;
const seed = n => { let a = n >>> 0; rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = a => a[Math.floor(rnd() * a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const some = (a, n) => shuf(a).slice(0, n);
const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const until = f => { for (let i = 0; i < 20000; i++) { const x = f(); if (x) return x; } throw Error('no question found'); };
/* fixed option order (statement-style questions) */
const fixed = (t, l, q, o, a, e, s) => ({ t, l, q, o, a, e, s });
/* shuffled options from the right answer and wrong ones */
function mixed(t, l, q, right, wrong, e, s) {
  right = String(right);
  const w = [...new Set(wrong.map(String))].filter(x => x !== right).slice(0, 4);
  if (w.length < 4) return null;
  const o = shuf([right, ...w]);
  return { t, l, q, o, a: o.indexOf(right), e, s };
}
const numMix = (t, l, q, n, e, s, min = 0) => mixed(t, l, q, n, shuf([n - 1, n + 1, n + 2, n - 2, n + 3, n - 3]).filter(x => x >= min), e, s);
const li = a => '<ul>' + a.map(x => '<li>' + x + '</li>').join('') + '</ul>';
const TWO = ['Only conclusion I follows', 'Only conclusion II follows', 'Either I or II follows', 'Neither I nor II follows', 'Both I and II follow'];

/* options for three conclusions: mask is the set that follows */
function threeOpt(mask) {
  const name = m => m === 0 ? 'None follows' : m === 7 ? 'All follow' : 'Only ' + [0, 1, 2].filter(i => m >> i & 1).map(i => ROM[i]).join(' and ') + (m === 1 || m === 2 || m === 4 ? ' follows' : ' follow');
  const o = shuf([mask, ...some([0, 1, 2, 3, 4, 5, 6, 7].filter(m => m !== mask), 4)]).sort((a, b) => a - b);
  return { o: o.map(name), a: o.indexOf(mask) };
}

/* ================= INEQUALITY ================= */
const FLIP = { '>': '<', '<': '>', '≥': '≤', '≤': '≥', '=': '=' };
const TRUTH = { '>': 4, '<': 1, '=': 2, '≥': 6, '≤': 3 };           // bit: 1 "<", 2 "=", 4 ">"
function closure(rels) {
  const ks = [...new Set(rels.flatMap(r => [r[0], r[2]]))], g = {};
  ks.forEach(a => { g[a] = {}; ks.forEach(b => g[a][b] = a === b ? 1 : 0); });
  const up = (a, b, v) => { if (v > g[a][b]) g[a][b] = v; };
  rels.forEach(([a, op, b]) => { if (op === '>') up(a, b, 2); if (op === '<') up(b, a, 2); if (op === '≥' || op === '=') up(a, b, 1); if (op === '≤' || op === '=') up(b, a, 1); });
  ks.forEach(k => ks.forEach(i => ks.forEach(j => { if (g[i][k] && g[k][j]) up(i, j, Math.max(g[i][k], g[k][j])); })));
  g.ok = ks.every(k => g[k][k] < 2);
  return g;
}
/* which of < = > are still possible between a and b */
function poss(g, a, b) { let p = 7; if (g[a][b] === 2) p &= 4; else if (g[a][b] === 1) p &= 6; if (g[b][a] === 2) p &= 1; else if (g[b][a] === 1) p &= 3; return p; }
const SYM = { 1: '<', 2: '=', 3: '≤', 4: '>', 6: '≥', 7: 'no fixed relation' };
function neg(c) { const [a, op, b] = c; return op === '=' ? [[a, '>', b], [a, '<', b]] : [[a, { '>': '≤', '<': '≥', '≥': '<', '≤': '>' }[op], b]]; }
function judgeIneq(rels, cs) {
  const g = closure(rels);
  const f = cs.map(([a, op, b]) => (poss(g, a, b) & ~TRUTH[op]) === 0);
  const both = (i, j) => !neg(cs[i]).some(x => neg(cs[j]).some(y => closure([...rels, x, y]).ok));
  return { g, f, both };
}
function chainText(names, ops) { return names.map((n, i) => i ? ops[i - 1] + ' ' + n : n).join(' '); }
function whyIneq(rels, c) {
  const [a, , b] = c, g = closure(rels), p = poss(g, a, b);
  if (p === 7) return `<b>${a}</b> and <b>${b}</b>: the signs clash on the way (or no link), so no relation is fixed.`;
  let from = a, to = b; if (!(g[a][b])) { from = b; to = a; }
  const q = [[from]], seen = new Set([from]); let path;
  while (q.length) { const w = q.shift(), z = w[w.length - 1]; if (z === to) { path = w; break; } for (const [x, op, y] of rels) for (const [u, o, v] of [[x, op, y], [y, FLIP[op], x]]) if (u === z && !seen.has(v) && '>≥='.includes(o)) { seen.add(v); q.push([...w, o, v]); } }
  return `${path.join(' ')} gives <b>${a} ${SYM[p]} ${b}</b>.`;
}
function genIneq(l) {
  if (l === 3 && rnd() < .3) return ineqBlank();
  return until(() => {
    const names = some([...'ABCDEFGHJKLMNPQRSTUVWXYZ'], 8), OPS = ['>', '<', '≥', '≤', '='];
    let st = [], rels = [], all = [];
    const chain = (ns) => { const bias = pick([['>', '≥', '='], ['<', '≤', '=']]); const ops = ns.slice(1).map(() => rnd() < .8 ? pick(bias) : pick(OPS)); st.push([ns, ops]); ns.slice(1).forEach((n, i) => rels.push([ns[i], ops[i], n])); all.push(...ns); };
    if (l === 1) chain(names.slice(0, int(4, 5)));
    else { const a = names.slice(0, int(3, 4)); chain(a); const j = pick(a); const rest = names.slice(4, 4 + int(2, 3)); const b = rest.slice(); b.splice(int(0, b.length), 0, j); chain(b); if (l === 3) { const k = pick(rest); chain(shuf([k, names[7]])); } }
    all = [...new Set(all)];
    const g = closure(rels); if (!g.ok) return;
    const nc = l === 3 && rnd() < .5 ? 3 : 2;
    const cs = []; const adj = (a, b) => rels.some(r => (r[0] === a && r[2] === b) || (r[0] === b && r[2] === a));
    const far = () => until(() => { const [a, b] = some(all, 2); return adj(a, b) && rnd() < .85 ? null : [a, b]; });
    const mk = (a, b) => { const p = poss(g, a, b); const want = p === 7 ? pick(OPS) : rnd() < .6 ? SYM[p] : pick(OPS); return [a, want, b]; };
    const [a, b] = far();
    if (nc === 2 && rnd() < .35) { const p = poss(g, a, b); if (p === 6) cs.push([a, '>', b], [a, '=', b]); else if (p === 3) cs.push([a, '<', b], [a, '=', b]); else if (p === 7) { const o = pick(['>', '<']); cs.push([a, o, b], [a, o === '>' ? '≤' : '≥', b]); } else return; }
    else { cs.push(mk(a, b)); while (cs.length < nc) { const [c, d] = far(); cs.push(mk(c, d)); } }
    const key = c => c.join('') , flip = c => c[2] + FLIP[c[1]] + c[0];
    if (new Set(cs.flatMap(c => [key(c), flip(c)])).size < 2 * nc) return;
    const J = judgeIneq(rels, cs);
    const T = shuf(cs);
    const F = T.map(c => J.f[cs.indexOf(c)]);
    let coded = l === 3 && rnd() < .5, map = null;
    const show = (ns, ops) => coded ? ns.map((n, i) => i ? map[ops[i - 1]] + ' ' + n : n).join(' ') : chainText(ns, ops);
    let head = '';
    if (coded) {
      const sy = some(['@', '#', '$', '%', '&', '©'], 5); map = {}; OPS.forEach((o, i) => map[o] = sy[i]);
      const say = { '>': 'P is neither smaller than nor equal to Q', '<': 'P is neither greater than nor equal to Q', '≥': 'P is not smaller than Q', '≤': 'P is not greater than Q', '=': 'P is neither greater than nor smaller than Q' };
      head = li(shuf(OPS).map(o => `P ${map[o]} Q: ${say[o]}`));
    }
    const esc = x => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const s = head + '<p class="st">' + st.map(([n, o]) => esc(show(n, o))).join('<br>') + '</p>';
    const q = '<b>Conclusions</b><br>' + T.map((c, i) => ROM[i] + '. ' + esc(show([c[0], c[2]], [c[1]]))).join('<br>');
    const e = li(T.map((c, i) => ROM[i] + ' ' + (F[i] ? '✓ ' : '✗ ') + whyIneq(rels, c).replace(/ < /g, ' &lt; ')));
    if (nc === 2) {
      let a5 = F[0] && F[1] ? 4 : F[0] ? 0 : F[1] ? 1 : 3, x = '';
      if (a5 === 3 && !neg(T[0]).some(x => neg(T[1]).some(y => closure([...rels, x, y]).ok))) {
        const same = new Set([T[0][0], T[0][2], T[1][0], T[1][2]]).size === 2; if (!same) return;
        a5 = 2; x = '<p>Neither is certain alone, but together they cover every case left. One must be true: <b>either–or</b>.</p>';
      }
      return Object.assign(fixed('ineq', l, q, TWO, a5, (coded ? '<p>Decoded: ' + st.map(([n, o]) => esc(chainText(n, o))).join('; ') + '</p>' : '') + e + x, s), { raw: { rels, cs: T, map } });
    }
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (!F[i] && !F[j] && !neg(T[i]).some(x => neg(T[j]).some(y => closure([...rels, x, y]).ok))) return;
    // all three failing together must also be possible when none of a trio follows
    const O = threeOpt(F.reduce((m, f, i) => m | (f ? 1 << i : 0), 0));
    return Object.assign(fixed('ineq', l, q, O.o, O.a, (coded ? '<p>Decoded: ' + st.map(([n, o]) => esc(chainText(n, o))).join('; ') + '</p>' : '') + e, s), { raw: { rels, cs: T, map } });
  });
}
function ineqBlank() {
  return until(() => {
    const n = some([...'ABCDEFGHKLMNPRSTVW'], 6), OPS = ['>', '<', '≥', '≤', '='];
    const ops = Array.from({ length: 5 }, () => pick(OPS)); const [i, j] = some([0, 1, 2, 3, 4], 2).sort();
    const ends = [[n[0], n[int(3, 4)]], [n[5], n[int(1, 2)]]];
    const goals = ends.map(([a, b]) => [a, pick(['>', '<']), b]);
    const works = (x, y) => { const o = ops.slice(); o[i] = x; o[j] = y; const r = o.map((z, k) => [n[k], z, n[k + 1]]); return judgeIneq(r, goals).f.every(Boolean); };
    const all = OPS.flatMap(x => OPS.map(y => [x, y])), good = all.filter(p => works(...p)), bad = all.filter(p => !works(...p));
    if (!good.length || good.length > 6) return;
    const g = pick(good); const near = bad.filter(p => p[0] === g[0] || p[1] === g[1]);
    if (near.length < 4) return;
    const esc = x => x.replace(/</g, '&lt;'), nm = p => esc(p.join('  and  '));
    const st = n.map((c, k) => k === 0 ? c : (k - 1 === i || k - 1 === j ? '<u>&nbsp;?&nbsp;</u>' : esc(ops[k - 1])) + ' ' + c).join(' ');
    const q = mixed('ineq', 3, `Which signs, in order, fill the blanks so that both <b>${esc(goals[0].join(' '))}</b> and <b>${esc(goals[1].join(' '))}</b> are definitely true?`, nm(g), near.map(nm), '', `<p class="st">${st}</p>`);
    if (!q) return;
    const o = ops.slice(); o[i] = g[0]; o[j] = g[1];
    q.e = `<p>With these signs: ${esc(chainText(n, o))}. Every sign on each path points one way, with at least one strict sign.</p>`;
    q.raw = { n, ops, i, j, goals }; return q;
  });
}

/* ================= SYLLOGISM ================= */
/* A "world" is the set of Venn regions that have members. Statements either forbid regions or demand one from a group. */
const NOUN = ['pens', 'books', 'lamps', 'trains', 'coins', 'rivers', 'doors', 'clocks', 'shirts', 'phones', 'walls', 'cups', 'roads', 'birds', 'keys', 'chairs', 'boats', 'maps', 'stamps', 'plates', 'bags', 'trees', 'cards', 'wheels'];
function worlds(n, sts) {
  const reg = []; for (let r = 1; r < 1 << n; r++) reg.push(r);
  const where = f => reg.reduce((m, r) => f(r) ? m | (1 << r) : m, 0);          // bit r of the mask = region r
  const has = i => r => r >> i & 1;
  let F = 0; const need = [];
  for (let i = 0; i < n; i++) need.push(where(has(i)));
  const inn = (a, b) => where(r => has(a)(r) && has(b)(r)), out = (a, b) => where(r => has(a)(r) && !has(b)(r));
  sts.forEach(([k, a, b]) => { if (k === 'A') F |= out(a, b); if (k === 'E') F |= inn(a, b); if (k === 'I') need.push(inn(a, b)); if (k === 'O') need.push(out(a, b)); if (k === 'W') F |= out(b, a); if (k === 'F') need.push(inn(a, b), out(a, b)); });
  const okWith = (f, nd) => nd.every(m => m & ~f);
  const w = { F, need, ok: okWith(F, need), inn, out, reg };
  w.sure = ([k, a, b]) => k === 'A' ? !(out(a, b) & ~F) : k === 'E' ? !(inn(a, b) & ~F) : need.some(m => !((m & ~F) & ~(k === 'I' ? inn(a, b) : out(a, b))));
  w.can = ([k, a, b]) => k === 'A' ? okWith(F | out(a, b), need) : k === 'E' ? okWith(F | inn(a, b), need) : !!((k === 'I' ? inn(a, b) : out(a, b)) & ~F);
  return w;
}
const cap = s => s[0].toUpperCase() + s.slice(1);
const sayS = (N, [k, a, b]) => ({ A: `All ${N[a]} are ${N[b]}.`, E: `No ${N[a]} are ${N[b]}.`, I: `Some ${N[a]} are ${N[b]}.`, O: `Some ${N[a]} are not ${N[b]}.`, F: `Only a few ${N[a]} are ${N[b]}.`, W: `Only ${N[a]} are ${N[b]}.` })[k];
const sayC = (N, c) => c[3] ? (c[0] === 'A' ? `All ${N[c[1]]} being ${N[c[2]]} is a possibility.` : `Some ${N[c[1]]} being ${N[c[2]]} is a possibility.`) : sayS(N, c);
function whyS(N, w, c) {
  const [k, a, b, p] = c, X = N[a], Y = N[b];
  if (p) return w.can(c) ? (k === 'A' ? `nothing stops every ${X} item sitting inside ${Y}.` : `nothing stops ${X} and ${Y} overlapping.`) : (k === 'A' ? `some ${X} are guaranteed to lie outside ${Y}, so “all” is blocked.` : `${X} and ${Y} are fully separated.`);
  if (w.sure(c)) return { A: `${X} sits fully inside ${Y}.`, E: `${X} and ${Y} are fully separated.`, I: `one overlap of ${X} and ${Y} is guaranteed.`, O: `at least one of the ${X} is guaranteed to lie outside ${Y}.` }[k];
  if (!w.can(c)) return { A: `some ${X} must lie outside ${Y}.`, E: `${X} and ${Y} must overlap.`, I: `${X} and ${Y} can never overlap.`, O: `every one of the ${X} is inside ${Y}.` }[k];
  return { A: `you can draw some ${X} outside ${Y}.`, E: `you can draw ${X} and ${Y} overlapping.`, I: `you can draw ${X} and ${Y} apart.`, O: `you can draw all ${X} inside ${Y}.` }[k];
}
function genSyll(l) {
  return until(() => {
    const n = l === 1 ? 3 : l === 2 ? pick([3, 4]) : 4, N = some(NOUN, n);
    const kinds = l === 1 ? ['A', 'A', 'I', 'E'] : l === 2 ? ['A', 'I', 'E', 'F', 'F'] : ['A', 'I', 'E', 'F', 'F', 'W', 'W'];
    const sts = []; for (let i = 1; i < n; i++) { const j = l === 3 && rnd() < .3 ? int(0, i - 1) : i - 1; const p = rnd() < .5 ? [i, j] : [j, i]; sts.push([pick(kinds), ...p]); }
    if (sts.every(s => s[0] === 'I') || sts.filter(s => s[0] === 'E').length > 1) return;
    const w = worlds(n, sts); if (!w.ok) return;
    const nc = l === 3 && rnd() < .5 ? 3 : 2, cs = [];
    const linked = (a, b) => sts.some(s => (s[1] === a && s[2] === b) || (s[1] === b && s[2] === a));
    const pair = () => until(() => { const p = some([...Array(n).keys()], 2); return linked(...p) && rnd() < .8 ? null : p; });
    if (nc === 2 && l > 1 && rnd() < .3) { const [a, b] = pair(); cs.push(...(rnd() < .6 ? [['I', a, b], ['E', a, b]] : [['A', a, b], ['O', a, b]])); }
    else while (cs.length < nc) { const [a, b] = pair(); if (l > 1 && rnd() < .4) cs.push([pick(['A', 'A', 'I']), a, b, 1]); else cs.push([pick(l === 1 ? ['A', 'I', 'I', 'E'] : ['A', 'I', 'E', 'O']), a, b]); }
    // no repeats, no conclusion that just copies a statement, no "possibility" of something already certain (books disagree on those)
    const sym = c => (c[0] === 'I' || c[0] === 'E' ? c[0] + [c[1], c[2]].sort().join('') : c.slice(0, 3).join('')) + (c[3] || '');
    if (new Set(cs.map(sym)).size < nc) return;
    if (cs.some(c => !c[3] && sts.some(s => sym(s) === sym(c)))) return;
    if (cs.some(c => c[3] && w.sure(c))) return;
    const C = shuf(cs), F = C.map(c => c[3] ? w.can(c) : w.sure(c));
    // pairs that cover every world
    const NEG = { A: 'O', O: 'A', I: 'E', E: 'I' };
    const cover = (c, d) => { if (c[3] || d[3]) return false; const x = [NEG[c[0]], c[1], c[2]], y = [NEG[d[0]], d[1], d[2]]; return !worlds(n, [...sts, x, y]).ok; };
    let bad = false, either = false;
    for (let i = 0; i < nc; i++) for (let j = i + 1; j < nc; j++) if (!F[i] && !F[j] && cover(C[i], C[j])) {
      const c = C[i], d = C[j], ks = [c[0], d[0]].sort().join(''), same = c[1] === d[1] && c[2] === d[2], sameSet = same || (c[1] === d[2] && c[2] === d[1]);
      if (nc === 2 && ((ks === 'EI' && sameSet) || (ks === 'AO' && same))) either = true; else bad = true;
    }
    if (bad) return;
    const s = '<p class="st">' + shuf(sts).map(x => sayS(N, x)).join('<br>') + '</p>', q = '<b>Conclusions</b><br>' + C.map((c, i) => ROM[i] + '. ' + sayC(N, c)).join('<br>');
    let e = li(C.map((c, i) => `${ROM[i]} ${F[i] ? '✓' : '✗'} ${cap(whyS(N, w, c))}`));
    const raw = { n, sts, C, F };
    if (nc === 3) { const O = threeOpt(F.reduce((m, f, i) => m | (f ? 1 << i : 0), 0)); return Object.assign(fixed('syll', l, q, O.o, O.a, e, s), { raw }); }
    if (either) e += '<p>Neither is certain alone, but one of them must be true: <b>either–or</b>.</p>';
    return Object.assign(fixed('syll', l, q, TWO, either ? 2 : F[0] && F[1] ? 4 : F[0] ? 0 : F[1] ? 1 : 3, e, s), { raw });
  });
}

/* ================= CODING ================= */
const L2N = c => AB.indexOf(c) + 1, N2L = n => AB[((n - 1) % 26 + 26) % 26];
const isV = c => 'AEIOU'.includes(c);
const RULES = [];
for (let k = -5; k <= 5; k++) if (k) { const s = (k > 0 ? '+' : '−') + Math.abs(k); RULES.push([`every letter ${s}`, w => [...w].map(c => N2L(L2N(c) + k)).join('')]); RULES.push([`write the word backwards, then every letter ${s}`, w => [...w].reverse().map(c => N2L(L2N(c) + k)).join('')]); }
for (const [a, b] of [[1, -1], [-1, 1], [2, -2], [-2, 2], [1, -2], [2, -1], [1, 2], [2, 1], [-1, -2], [3, -3]]) { const f = x => (x > 0 ? '+' : '−') + Math.abs(x); RULES.push([`odd places ${f(a)}, even places ${f(b)}`, w => [...w].map((c, i) => N2L(L2N(c) + (i % 2 ? b : a))).join('')]); RULES.push([`vowels ${f(a)}, consonants ${f(b)}`, w => [...w].map(c => N2L(L2N(c) + (isV(c) ? a : b))).join('')]); }
RULES.push(['each letter becomes its opposite (A↔Z, sum 27)', w => [...w].map(c => N2L(27 - L2N(c))).join('')]);
RULES.push(['opposite letters, written backwards', w => [...w].reverse().map(c => N2L(27 - L2N(c))).join('')]);
RULES.push(['+1, +2, +3 … as you move right', w => [...w].map((c, i) => N2L(L2N(c) + i + 1)).join('')]);
RULES.push(['−1, −2, −3 … as you move right', w => [...w].map((c, i) => N2L(L2N(c) - i - 1)).join('')]);
RULES.push(['word written backwards', w => [...w].reverse().join('')]);
const WORDS = ['BANK', 'LOAN', 'CREDIT', 'MARKET', 'POLICY', 'BUDGET', 'RUPEE', 'TRADE', 'GROWTH', 'BRANCH', 'LEDGER', 'PROFIT', 'EXPORT', 'SILVER', 'FINANCE', 'DEPOSIT', 'REPORT', 'SECTOR', 'VAULT', 'CASHIER', 'MINT', 'PAYMENT', 'SURPLUS', 'TENDER', 'INCOME', 'AUDIT', 'CHEQUE', 'WALLET', 'NOTES', 'STOCK'];
const spaced = w => [...w].join(' ');
function codeShift(l) {
  return until(() => {
    const ws = some(WORDS, 3), [nm, f] = pick(l === 1 ? RULES.filter(r => !/vowels|opposite letters|−1, −2/.test(r[0])) : RULES);
    const ex = l === 1 ? ws.slice(0, 2) : ws.slice(0, 2), w = ws[2];
    const fits = RULES.filter(r => ex.every(x => r[1](x) === f(x)));
    const ans = f(w); if (fits.some(r => r[1](w) !== ans) || ans === w || ex.some(x => f(x) === x)) return;
    const wrong = [...new Set(shuf(RULES).map(r => r[1](w)).concat([...ans].reverse().join('')))].filter(x => x !== ans);
    const near = wrong.sort((a, b) => [...b].filter((c, i) => c === ans[i]).length - [...a].filter((c, i) => c === ans[i]).length).slice(0, 4);
    const q = mixed('code', l, `In that code, how is <b>${w}</b> written?`, ans, near, `<p>Rule: <b>${nm}</b>.</p><p class="st">${spaced(w)}<br>${spaced(ans)}</p>`, `<p>In a certain code, <b>${ex[0]}</b> is written as <b>${f(ex[0])}</b> and <b>${ex[1]}</b> as <b>${f(ex[1])}</b>.</p>`);
    if (q) q.raw = { ex, w, nm }; return q;
  });
}
const CWORDS = ['money', 'rate', 'bank', 'growth', 'public', 'credit', 'market', 'policy', 'trade', 'fund', 'value', 'stable', 'price', 'digital', 'rural'];
const CODES = ['ka', 'pi', 'ro', 'su', 'ne', 'ti', 'mo', 'la', 'ze', 'ju', 'vo', 'fa', 'hi', 'ge', 'da', 'xu'];
function codeLang(l) {
  return until(() => {
    const W = some(CWORDS, l === 3 ? 9 : 8), C = some(CODES, 12), map = {}; W.forEach((w, i) => map[w] = C[i]);
    const S = Array.from({ length: l === 3 ? 4 : 4 }, () => some(W, 4));
    if (new Set(S.map(s => s.slice().sort().join())).size < 4) return;
    const used = [...new Set(S.flat())]; const sig = w => S.map(s => s.includes(w) ? 1 : 0).join('');
    const uniq = used.filter(w => used.filter(x => sig(x) === sig(w)).length === 1), twins = used.filter(w => used.filter(x => sig(x) === sig(w)).length === 2);
    if (uniq.length < 4) return;
    const s = '<p>In a certain code language:</p><p class="st">' + S.map(x => `“${x.join(' ')}” → “${shuf(x.map(w => map[w])).join(' ')}”`).join('<br>') + '</p>';
    const whyW = w => { const inn = S.map((x, i) => x.includes(w) ? i + 1 : 0).filter(Boolean); return `<b>${w}</b> appears only in line${inn.length > 1 ? 's' : ''} ${inn.join(', ')}; the code with the same footprint is <b>${map[w]}</b>.`; };
    const mode = l < 3 ? pick(['w', 'c']) : pick(['w', 'new', 'cbd']);
    const raw = { S, map, mode };
    let q;
    if (mode === 'w') { const w = pick(uniq); q = mixed('code', l, `What is the code for <b>${w}</b>?`, map[w], some(used.filter(x => x !== w), 4).map(x => map[x]), `<p>${whyW(w)}</p>`, s); raw.w = w; }
    if (mode === 'c') { const w = pick(uniq); q = mixed('code', l, `Which word has the code <b>${map[w]}</b>?`, w, some(used.filter(x => x !== w), 4), `<p>${whyW(w)}</p>`, s); raw.w = w; }
    if (mode === 'new') { const [a, b] = some(uniq, 2), nw = pick(CWORDS.filter(w => !W.includes(w))), free = C.filter(c => !Object.values(map).includes(c)); const right = shuf([map[a], map[b], free[0]]).join(' '); const o = used.filter(x => x !== a && x !== b); const wrong = [[map[a], map[o[0]], free[1]], [map[b], map[o[1]], free[2]], [map[a], map[b], map[o[2]]], [map[o[0]], map[o[1]], free[0]]].map(x => shuf(x).join(' ')); q = mixed('code', l, `What <b>may be</b> the code for “${shuf([a, b, nw]).join(' ')}”?`, right, wrong, li([whyW(a), whyW(b), `<b>${nw}</b> is new, so its code must be one never seen above.`]), s); Object.assign(raw, { a, b }); }
    if (mode === 'cbd') { if (twins.length < 2) return; const w = pick(twins), tw = used.find(x => x !== w && sig(x) === sig(w)); const ans = `Either ${[map[w], map[tw]].sort().join(' or ')}`; const o = used.filter(x => x !== w && x !== tw); q = mixed('code', l, `What is the code for <b>${w}</b>?`, ans, [map[w], map[tw], map[o[0]], `Either ${[map[w], map[o[1]]].sort().join(' or ')}`], `<p><b>${w}</b> and <b>${tw}</b> always appear together, so their two codes cannot be told apart.</p>`, s); Object.assign(raw, { w, tw }); }
    if (q) q.raw = raw; return q;
  });
}
function codeTable(l) {
  return until(() => {
    const V = some([...'AEIOU'], 3), K = some([...'BDFGHJKLMNPRST'], 7), Ls = shuf([...V, ...K]), cd = some(['1', '2', '3', '4', '5', '6', '7', '8', '9', '#', '@', '%', '&amp;', '$', '+'], 10), map = {}; Ls.forEach((c, i) => map[c] = cd[i]);
    const w = some(Ls, 6), F = isV(w[0]), Z = isV(w[5]); if (!F && Z && rnd() < .8) return;
    const code = (rule) => { const c = w.map(x => map[x]); if (rule === 1) [c[0], c[5]] = [c[5], c[0]]; if (rule === 2) c[0] = c[5] = '*'; if (rule === 3) c[0] = map[w[5]]; return c.join(' '); };
    const r = F && !Z ? 1 : !F && !Z ? 2 : F && Z ? 3 : 0, ans = code(r);
    const c0 = w.map(x => map[x]); const sw = c0.slice();[sw[1], sw[2]] = [sw[2], sw[1]];
    const o1 = ans.split(' ');[o1[2], o1[3]] = [o1[3], o1[2]];
    const wrong = [0, 1, 2, 3].filter(x => x !== r).map(code).concat(o1.join(' '), sw.join(' '));
    const q = mixed('code', l, `What is the code for <b>${w.join(' ')}</b>?`, ans, wrong,
      `<p>${r ? 'Condition ' + ROM[r - 1] + ' applies' : 'No condition applies, so code directly'}: starts with a ${F ? 'vowel' : 'consonant'}, ends with a ${Z ? 'vowel' : 'consonant'}.</p>`,
      `<div class="tb"><table><tr><th>Letter</th>${Ls.map(c => `<td>${c}</td>`).join('')}</tr><tr><th>Code</th>${Ls.map(c => `<td>${map[c]}</td>`).join('')}</tr></table></div>` + li(['I. First letter vowel, last consonant: swap the codes of the first and last letters.', 'II. First and last both consonants: both are coded as *.', 'III. First and last both vowels: both take the code of the last letter.']));
    if (q) q.raw = { map, w: w.join('') }; return q;
  });
}
const genCode = l => l === 1 ? (rnd() < .7 ? codeShift(1) : codeLang(1)) : l === 2 ? (rnd() < .65 ? codeLang(2) : codeShift(2)) : (rnd() < .5 ? codeLang(3) : codeTable(3));

/* ================= SERIES ================= */
const SY = ['@', '#', '$', '%', '★', '+', '©', '&'];
const kind = c => /[A-Z]/.test(c) ? 'letter' : /\d/.test(c) ? 'number' : 'symbol';
const escA = c => c === '&' ? '&amp;' : c;
function genSeries(l) {
  const m = l === 1 ? pick(['pos', 'pos', 'word']) : l === 2 ? pick(['count', 'count', 'num', 'word']) : pick(['drop', 'count2', 'num2', 'word2']);
  return until(() => {
    if (m[0] === 'n') return seriesNum(l, m);
    if (m[0] === 'w') return seriesWord(l, m);
    const n = int(23, 28), let_ = some([...AB], 14); const row = Array.from({ length: n }, () => { const r = rnd(); return r < .42 ? let_.pop() || '7' : r < .72 ? String(int(1, 9)) : pick(SY); });
    const s = `<p class="st row">${row.map(escA).join(' ')}</p>`; const raw = { row, m };
    if (m === 'pos') {
      const from = pick(['left', 'right']), dir = pick(['left', 'right']), a = int(8, 15), b = int(3, 7);
      const i = from === 'left' ? a - 1 : n - a, j = dir === 'left' ? i - b : i + b; if (j < 0 || j >= n) return;
      const same = from === dir; const final = same ? a - b : a + b;
      const q = mixed('series', l, `Which element is <b>${ord(b)} to the ${dir}</b> of the <b>${ord(a)} from the ${from} end</b>?`, escA(row[j]), shuf([j - 1, j + 1, j + 2, j - 2, j + 3, j - 3, i]).filter(x => x >= 0 && x < n).map(x => escA(row[x])),
        `<p>${same ? 'Same word twice (' + from + ', ' + dir + '): subtract' : 'Different words (' + from + ', ' + dir + '): add'}. ${a} ${same ? '−' : '+'} ${b} = <b>${final}${ord(final).slice(-2)} from the ${from}</b>: ${escA(row[j])}.</p>`, s);
      if (q) q.raw = Object.assign(raw, { ans: row[j] }); return q;
    }
    const K = ['letter', 'number', 'symbol'], [mid, pre, post] = [pick(K), pick(K), pick(K)];
    if (m === 'count') {
      if (mid === pre && mid === post) return;
      const hit = row.map((c, i) => i && i < n - 1 && kind(c) === mid && kind(row[i - 1]) === pre && kind(row[i + 1]) === post ? i : -1).filter(i => i >= 0);
      if (hit.length < 1 || hit.length > 5) return;
      const q = numMix('series', l, `How many <b>${mid}s</b> are immediately preceded by a <b>${pre}</b> and immediately followed by a <b>${post}</b>?`, hit.length, `<p>${hit.map(i => row.slice(i - 1, i + 2).map(escA).join(' ')).join(' &nbsp;|&nbsp; ')}</p>`, s);
      if (q) q.raw = Object.assign(raw, { mid, pre, post, ans: hit.length }); return q;
    }
    if (m === 'count2') {
      if (mid === pre && mid === post) return;
      const hit = row.map((c, i) => i && i < n - 1 && kind(c) === mid && kind(row[i - 1]) === pre && kind(row[i + 1]) !== post ? i : -1).filter(i => i >= 0);
      if (hit.length < 2 || hit.length > 6) return;
      const q = numMix('series', l, `How many <b>${mid}s</b> are immediately preceded by a <b>${pre}</b> but <b>not</b> immediately followed by a <b>${post}</b>? (Ignore the two end elements.)`, hit.length, `<p>${hit.map(i => row.slice(i - 1, i + 2).map(escA).join(' ')).join(' &nbsp;|&nbsp; ')}</p>`, s);
      if (q) q.raw = Object.assign(raw, { mid, pre, post, ans: hit.length }); return q;
    }
    const drop = pick(K), left = row.filter(c => kind(c) !== drop), a = int(4, 9), from = pick(['left', 'right']); if (left.length < a + 3) return;
    const i = from === 'left' ? a - 1 : left.length - a; const near = [i - 1, i + 1, i - 2, i + 2, i + 3, i - 3].filter(x => x >= 0 && x < left.length).map(x => escA(left[x]));
    const q = mixed('series', l, `If all the <b>${drop}s</b> are dropped, which element is <b>${ord(a)} from the ${from} end</b>?`, escA(left[i]), shuf(near), `<p>What is left: ${left.map((c, k) => k === i ? '<b>[' + escA(c) + ']</b>' : escA(c)).join(' ')}</p>`, s);
    if (q) q.raw = Object.assign(raw, { drop, a, from, ans: left[i] }); return q;
  });
}
function seriesNum(l, m) {
  const N = Array.from({ length: 5 }, () => int(123, 987)).map(String); if (new Set(N).size < 5 || N.some(x => x.includes('0') || new Set(x).size < 3)) return;
  const ops = { 'the first and last digits are interchanged': x => x[2] + x[1] + x[0], 'the first and second digits are interchanged': x => x[1] + x[0] + x[2], 'the second and third digits are interchanged': x => x[0] + x[2] + x[1], 'the digits are arranged in ascending order': x => [...x].sort().join(''), 'the digits are arranged in descending order': x => [...x].sort().reverse().join('') };
  const op = pick(Object.keys(ops)), T = N.map(ops[op]); if (new Set(T).size < 5) return;
  const so = T.slice().sort((a, b) => b - a), rk = pick([0, 1, 2, 3, 4]), nm = ['highest', 'second highest', 'third highest', 'second lowest', 'lowest'][rk], i = T.indexOf(so[rk]);
  const s = `<p class="st row">${N.join(' &nbsp; ')}</p>`; let q;
  if (m === 'num') q = mixed('series', l, `If in each number ${op}, which original number becomes the <b>${nm}</b>?`, N[i], N.filter((_, k) => k !== i), `<p>New numbers: ${N.map((x, k) => x + '→' + T[k]).join(', ')}.</p>`, s);
  else { const j = T.indexOf(so[pick([0, 1, 4].filter(x => x !== rk))]); const nm2 = ['highest', 'second highest', 'third highest', 'second lowest', 'lowest'][so.indexOf(T[j])], a = +T[i][0] * 1 + +T[i][2], b = +T[j][1]; const v = a + b; q = numMix('series', l, `In each number ${op}. Add the <b>first and third digits of the new ${nm}</b> number to the <b>middle digit of the new ${nm2}</b> number. What do you get?`, v, `<p>New numbers: ${T.join(', ')}. ${cap(nm)}: ${T[i]}; ${nm2}: ${T[j]}. ${T[i][0]} + ${T[i][2]} + ${T[j][1]} = <b>${v}</b>.</p>`, s); }
  if (q) q.raw = { N, op, nm, m }; return q;
}
function seriesWord(l, m) {
  const w = pick(['PRODUCTION', 'MONETARY', 'BANKING', 'CURRENCY', 'GOVERNOR', 'STRATEGY', 'INFLATION', 'SECURITY', 'TREASURY', 'COMPLIANCE', 'DEPOSITORS', 'MANAGEMENT', 'EXCHANGE', 'LIQUIDITY', 'RESOLUTION', 'DISCOUNT', 'FRAMEWORK', 'OPERATION', 'CERTIFIED', 'HOUSEHOLD']);
  const dir = m === 'word' ? 'both' : pick(['forward', 'backward', 'both']), hit = [];
  for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) { const d = L2N(w[j]) - L2N(w[i]); if ((dir !== 'backward' && d === j - i) || (dir !== 'forward' && -d === j - i)) hit.push(w[i] + w[j]); }
  const txt = { both: 'in the English alphabet (in <b>either direction</b>)', forward: 'in the English alphabet, in <b>forward direction only</b>', backward: 'in the English alphabet, in <b>backward direction only</b>' }[dir];
  const q = numMix('series', l, `How many pairs of letters in <b>${w}</b> have as many letters between them in the word as ${txt}?`, hit.length, `<p>${hit.length ? hit.join(', ') : 'No pair fits'}. Write each letter’s number underneath and match the gaps.</p>`, '');
  if (q) q.raw = { w, dir, ans: hit.length }; return q;
}

/* ================= MACHINE INPUT–OUTPUT ================= */
const MW = ['tiger', 'apple', 'green', 'paper', 'cloud', 'river', 'stone', 'mango', 'house', 'light', 'brave', 'eagle', 'karma', 'ocean', 'queen', 'solar', 'urban', 'vivid', 'japan', 'index', 'flute', 'night', 'wheat', 'dance'];
const isN = x => /^\d+$/.test(x), byN = (a, b) => a - b;
const MACH = [];
{ // each rule: name, step(line, k) -> new line, or null when finished
  const alt = (nAsc, wAsc, nEnd) => ({ d: `one number and one word per step. The ${nAsc ? 'smallest' : 'largest'} remaining number goes to the far ${nEnd ? 'left' : 'right'} end; the ${wAsc ? 'first' : 'last'} remaining word in dictionary order goes to the far ${nEnd ? 'right' : 'left'} end. Later picks push earlier ones inward.`, k: 'push', nAsc, wAsc, nEnd });
  for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) MACH.push(alt(a, b, c));
  const one = (nAsc, wAsc, first) => ({ d: `one element per step, filling places from the left. Numbers (${nAsc ? 'ascending' : 'descending'}) and words (${wAsc ? 'dictionary order' : 'reverse dictionary order'}) alternate, starting with a ${first ? 'number' : 'word'}.`, k: 'fill', nAsc, wAsc, first });
  for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) MACH.push(one(a, b, c));
}
const tweak = x => String(+x % 2 ? +x + 1 : +x - 1);
function runM(M, line, mod) {
  let ns = line.filter(isN).sort((a, b) => M.nAsc ? a - b : b - a), ws = line.filter(x => !isN(x)).sort(); if (!M.wAsc) ws.reverse();
  const out = []; let cur = line.slice();
  if (M.k === 'push') ns.forEach((n, i) => { cur = cur.filter(x => x !== n && x !== ws[i]); const v = mod ? tweak(n) : n; cur = M.nEnd ? [v, ...cur, ws[i]] : [ws[i], ...cur, v]; out.push(cur); });
  else for (let i = 0; i < line.length; i++) { const x = (i % 2 === 0) === !!M.first ? ns[i >> 1] : ws[i >> 1]; const at = cur.indexOf(x, i); cur = cur.slice(); cur.splice(at, 1); cur.splice(i, 0, mod && isN(x) ? tweak(x) : x); out.push(cur); }
  if (out.length > 1 && same(out[out.length - 1], out[out.length - 2])) out.pop();   // the last element falls into place by itself
  return out;
}
const freshLine = n => { const ds = some([...Array(80).keys()].map(x => x + 12), 30), N = []; for (const d of ds) { if (N.length < n && N.every(x => Math.abs(x - d) > 3)) N.push(d); } const firsts = new Set(), W = []; for (const w of shuf(MW)) if (W.length < n && !firsts.has(w[0])) { W.push(w); firsts.add(w[0]); } return shuf([...N.map(String), ...W]); };
const same = (a, b) => a.join() === b.join();
function genMachineSet(l, count) {
  return until(() => {
    const M = pick(l === 1 ? MACH.filter(m => m.k === 'fill') : MACH), mod = l === 3, n = l === 1 ? 3 : 4;
    const ex = freshLine(n), inp = freshLine(n), A = runM(M, ex, mod), B = runM(M, inp, mod);
    const moves = (line, S) => S.every((s, i) => !same(s, i ? S[i - 1] : line));       // every step must visibly change the line
    if (!moves(ex, A) || !moves(inp, B)) return;
    // the shown example must point to one behaviour only
    for (const m2 of MACH) for (const md of [false, true]) if (runM(m2, ex, md).map(x => x.join()).join('|') === A.map(x => x.join()).join('|') && runM(m2, inp, md).map(x => x.join()).join('|') !== B.map(x => x.join()).join('|')) return;
    const T = B.length, full = [inp, ...B];
    const s = `<p>A machine rearranges a line of words and numbers step by step:</p><div class="tb"><table class="io"><tr><th>Input</th><td>${ex.join(' ')}</td></tr>${A.map((x, i) => `<tr><th>Step ${ROM[i]}</th><td>${x.join(' ')}</td></tr>`).join('')}</table></div><p>Step ${ROM[A.length - 1]} is the last. Same rule, new input:</p><p class="st row">${inp.join(' ')}</p>`;
    const why = `<p>Rule: ${M.d}${mod ? ' While moving, odd numbers become +1 and even numbers −1.' : ''}</p><div class="tb"><table class="io">${B.map((x, i) => `<tr><th>${ROM[i]}</th><td>${x.join(' ')}</td></tr>`).join('')}</table></div>`;
    const qs = [], raw = { ex, inp, M, mod };
    const add = (q, chk) => { if (q && !qs.some(x => x.q === q.q)) { q.raw = Object.assign({ chk }, raw); qs.push(q); } };
    for (let tries = 0; tries < 60 && qs.length < count; tries++) {
      const k = int(Math.max(1, T - 4), T - 1), S = B[k - 1], len = S.length, z = int(0, 3);
      if (z === 0) { const i = int(1, len - 2), side = pick(['left', 'right']), j = side === 'left' ? i : len - 1 - i; add(mixed('machine', l, `In <b>step ${ROM[k - 1]}</b>, which element is <b>${ord(i + 1)} from the ${side}</b> end?`, S[j], shuf(S.filter((_, x) => x !== j)), why, s), ['at', k, i + 1, side, S[j]]); }
      if (z === 1) { const [i, j] = some([...Array(len).keys()], 2); const d = Math.abs(i - j) - 1; if (d < 1) continue; add(numMix('machine', l, `How many elements stand between <b>${S[i]}</b> and <b>${S[j]}</b> in step ${ROM[k - 1]}?`, d, why, s), ['btw', k, S[i], S[j], d]); }
      if (z === 2) { const d = int(2, 3), side = pick(['left', 'right']), i = int(0, len - 1), j = side === 'left' ? i - d : i + d; if (j < 0 || j >= len) continue; add(mixed('machine', l, `In <b>step ${ROM[k - 1]}</b>, which element is <b>${ord(d)} to the ${side} of ${S[i]}</b>?`, S[j], shuf(S.filter((_, x) => x !== j && x !== i)), why, s), ['rel', k, d, side, S[i], S[j]]); }
      if (z === 3) { const x = pick(B[T - 1].filter(isN)); const pos = B[T - 1].indexOf(x) + 1; add(numMix('machine', l, `In the <b>final step</b>, what is the position of <b>${x}</b> from the left end?`, pos, why, s, 1), ['pos', T, x, pos]); }
    }
    return qs.length >= count ? qs : null;
  });
}
const genMachine = l => genMachineSet(l, 1)[0];

/* ================= DIRECTION ================= */
const DV = { north: [0, 1], east: [1, 0], south: [0, -1], west: [-1, 0] }, DN = ['north', 'east', 'south', 'west'];
const D8 = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const dirOf = (x, y) => (y > 0 ? 'north' : y < 0 ? 'south' : '') + (x && y ? '-' : '') + (x > 0 ? 'east' : x < 0 ? 'west' : '');
const turn = (d, t) => DN[(DN.indexOf(d) + (t === 'right' ? 1 : 3)) % 4];
const cm = (x, y) => [y ? `${Math.abs(y)} m ${y > 0 ? 'north' : 'south'}` : '', x ? `${Math.abs(x)} m ${x > 0 ? 'east' : 'west'}` : ''].filter(Boolean).join(' and ');
function genDir(l) {
  if (l > 1 && rnd() < (l === 2 ? .35 : .75)) return dirPoints(l);
  if (l < 3 && rnd() < .15) return dirShadow(l);
  return until(() => {
    const nm = pick(['Asha', 'Rohan', 'Meera', 'Kabir', 'Tara', 'Dev']); let d = pick(DN), x = 0, y = 0; const legs = l === 1 ? 3 : int(4, 5), t = [], pts = [[0, 0]];
    for (let i = 0; i < legs; i++) { const n = pick(l === 1 ? [3, 4, 5, 6, 8, 10, 12] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15]); if (i) { const s = pick(['left', 'right']); d = turn(d, s); t.push(`turns ${s} and walks ${n} m`); } else t.push(`${nm} walks ${n} m towards the ${d}`); x += DV[d][0] * n; y += DV[d][1] * n; pts.push([x, y]); }
    const D = Math.hypot(x, y); if (!D || D % 1 || D > 40) return; if (l > 1 && !(x && y)) return;
    const s = `<p>${t[0]}, then ${t.slice(1).join(', then ')}.</p>`, z = pick(l === 1 ? ['dist', 'dir', 'face'] : ['dist', 'dir', 'both']);
    const e = `<p>Net: ${cm(x, y)} of the start${x && y ? `; √(${Math.abs(x)}² + ${Math.abs(y)}²) = <b>${D} m</b>` : ''}.${z === 'face' ? ` Last leg pointed <b>${d}</b>.` : ''}</p>`, raw = { t: s, x, y, d, z, pts };
    let q;
    if (z === 'dist') q = mixed('dir', l, 'What is the shortest distance between the start and the final point?', D + ' m', shuf([D + 1, D + 2, D - 1, D + 3, D + 5, D - 2].filter(v => v > 0)).map(v => v + ' m'), e, s);
    if (z === 'dir') q = mixed('dir', l, 'In which direction is the final point from the starting point?', cap(dirOf(x, y)), some(D8.filter(v => v !== dirOf(x, y)), 4).map(cap), e, s);
    if (z === 'face') q = mixed('dir', l, `Which direction is ${nm} facing at the end?`, cap(d), [...DN.filter(v => v !== d), 'north-east'].map(cap), e, s);
    if (z === 'both') { const o = dirOf(x, y), opp = dirOf(-x, -y), oth = dirOf(-x, y); q = mixed('dir', l, 'How far, and in which direction, is the <b>start</b> from the <b>final point</b>?', `${D} m, ${opp}`, [`${D} m, ${o}`, `${D} m, ${oth}`, `${D + 2} m, ${opp}`, `${D + 2} m, ${o}`], e + `<p>Seen from the end point, flip the direction: <b>${opp}</b>.</p>`, s); }
    if (q) { q.raw = raw; q.path = pts; } return q;
  });
}
function dirPoints(l) {
  return until(() => {
    const n = l === 3 ? 6 : 5, P = some([...'ABCDEFGHJKLMNPQRST'], n), pos = { [P[0]]: [0, 0] }, st = [];
    for (let i = 1; i < n; i++) { const b = l === 3 ? pick(P.slice(Math.max(0, i - 2), i)) : P[i - 1], d = pick(DN), m = pick([3, 4, 5, 6, 8, 9, 10, 12]); pos[P[i]] = [pos[b][0] + DV[d][0] * m, pos[b][1] + DV[d][1] * m]; st.push(rnd() < .5 ? [P[i], d, m, b] : [b, DN[(DN.indexOf(d) + 2) % 4], m, P[i]]); }
    if (new Set(Object.values(pos).map(String)).size < n) return;
    const [a, b] = some(P, 2), x = pos[a][0] - pos[b][0], y = pos[a][1] - pos[b][1], D = Math.hypot(x, y); if (!x || !y || D % 1 || st.some(s => (s[0] === a && s[3] === b) || (s[0] === b && s[3] === a))) return;
    let s; const T = shuf(st);
    if (l === 3 && rnd() < .5) { const sy = some(['@', '#', '$', '%', '★'], 4); s = li(DN.map((d, i) => `P ${sy[i]}n Q: P is n m ${d} of Q`)) + `<p class="st">${T.map(v => `${v[0]} ${sy[DN.indexOf(v[1])]}${v[2]} ${v[3]}`).join('; ')}</p>`; }
    else s = `<p>${T.map(v => `Point ${v[0]} is ${v[2]} m ${v[1]} of point ${v[3]}.`).join(' ')}</p>`;
    const o = dirOf(x, y), opp = dirOf(-x, -y), e = `<p>From ${b} to ${a}: ${cm(x, y)}. Distance √(${x * x} + ${y * y}) = <b>${D} m</b>, direction <b>${o}</b>.</p>`;
    const q = rnd() < .5 ? mixed('dir', l, `What is the direction of point <b>${a}</b> with respect to point <b>${b}</b>?`, cap(o), [cap(opp), cap(dirOf(-x, y)), cap(dirOf(x, -y)), cap(pick(DN))], e, s)
      : mixed('dir', l, `What is the shortest distance between <b>${a}</b> and <b>${b}</b>, and where is ${a} from ${b}?`, `${D} m, ${o}`, [`${D} m, ${opp}`, `${D + 1} m, ${o}`, `${D} m, ${dirOf(-x, y)}`, `${D + 1} m, ${opp}`], e, s);
    if (q) { q.raw = { st: T, a, b, pts: 1 }; q.map = Object.entries(pos); } return q;
  });
}
function dirShadow(l) {
  const am = rnd() < .5, side = pick(['left', 'right', 'front', 'back']), sh = am ? 'west' : 'east', i = DN.indexOf(sh);
  const face = DN[(i + { left: 1, right: 3, front: 0, back: 2 }[side]) % 4];
  const q = mixed('dir', l, `One ${am ? 'morning just after sunrise' : 'evening just before sunset'}, Nisha’s shadow falls ${side === 'front' ? 'exactly in front of her' : side === 'back' ? 'exactly behind her' : 'exactly to her ' + side}. Which way is she facing?`, cap(face), [...DN.filter(d => d !== face), 'north-east'].map(cap), `<p>${am ? 'Morning: sun in the east, shadow to the <b>west</b>' : 'Evening: sun in the west, shadow to the <b>east</b>'}. If ${sh} is at her ${side}, she faces <b>${face}</b>.</p>`, '');
  q.raw = { am, side, face }; return q;
}

/* ================= BLOOD RELATIONS ================= */
const REL = { father: ['p', 'm'], mother: ['p', 'f'], son: ['c', 'm'], daughter: ['c', 'f'], brother: ['s', 'm'], sister: ['s', 'f'], husband: ['w', 'm'], wife: ['w', 'f'] };
const NAMES2 = { spouse: ['husband', 'wife'], parent: ['father', 'mother'], child: ['son', 'daughter'], sib: ['brother', 'sister'], gp: ['grandfather', 'grandmother'], gc: ['grandson', 'granddaughter'], un: ['uncle', 'aunt'], ne: ['nephew', 'niece'], pil: ['father-in-law', 'mother-in-law'], cil: ['son-in-law', 'daughter-in-law'], sil: ['brother-in-law', 'sister-in-law'], cz: ['cousin', 'cousin'] };
function kin(facts) {                      // work out everything the facts imply
  const sex = {}, par = new Set(), sp = new Set(), sib = new Set(), P = [...new Set(facts.flatMap(f => [f[0], f[2]]))], k = (a, b) => a + b;
  facts.forEach(([a, r, b]) => { const [t, s] = REL[r]; sex[a] = s; if (t === 'p') par.add(k(a, b)); if (t === 'c') par.add(k(b, a)); if (t === 's') { sib.add(k(a, b)); sib.add(k(b, a)); } if (t === 'w') { sp.add(k(a, b)); sp.add(k(b, a)); } });
  for (let go = true; go;) {
    go = false; const add = (S, x) => { if (!S.has(x)) { S.add(x); go = true; } };
    for (const a of P) for (const b of P) if (a !== b) {
      if (sp.has(k(a, b)) && sex[a] && !sex[b]) { sex[b] = sex[a] === 'm' ? 'f' : 'm'; go = true; }
      for (const c of P) if (c !== a && c !== b) {
        if (sib.has(k(a, b)) && par.has(k(c, a))) add(par, k(c, b));
        if (sib.has(k(a, b)) && sib.has(k(b, c))) { add(sib, k(a, c)); add(sib, k(c, a)); }
        if (sp.has(k(a, b)) && par.has(k(a, c))) add(par, k(b, c));
        if (par.has(k(c, a)) && par.has(k(c, b))) { add(sib, k(a, b)); add(sib, k(b, a)); }
        if (par.has(k(a, c)) && par.has(k(b, c))) { add(sp, k(a, b)); add(sp, k(b, a)); }
      }
    }
  }
  const H = (S, a, b) => S.has(k(a, b));
  const rel = (x, y) => {
    if (H(sp, x, y)) return 'spouse'; if (H(par, x, y)) return 'parent'; if (H(par, y, x)) return 'child'; if (H(sib, x, y)) return 'sib';
    for (const m of P) if (m !== x && m !== y) {
      if (H(par, x, m) && H(par, m, y)) return 'gp'; if (H(par, y, m) && H(par, m, x)) return 'gc';
      if (H(sib, x, m) && H(par, m, y)) return 'un'; if (H(sib, y, m) && H(par, m, x)) return 'ne';
      if (H(par, x, m) && H(sp, m, y)) return 'pil'; if (H(sp, x, m) && H(par, y, m)) return 'cil';
      if (H(sib, x, m) && H(sp, m, y)) return 'sil'; if (H(sp, x, m) && H(sib, m, y)) return 'sil';
      for (const n of P) if (n !== x && n !== y && n !== m) { if (H(sp, x, m) && H(sib, m, n) && H(par, n, y)) return 'un'; if (H(par, m, x) && H(sib, m, n) && H(sp, n, y)) return 'ne'; if (H(par, m, x) && H(sib, m, n) && H(par, n, y)) return 'cz'; }
    }
    return null;
  };
  return { sex, par, sp, sib, P, rel };
}
function family() {                        // a random three-generation family
  const L = some([...'ABCDEFGHJKLMNPQRST'], 10); let i = 0; const T = {}, nw = (s, pa) => { const id = L[i++]; T[id] = { id, s, pa: pa || [], sp: null }; return id; }, wed = (a, b) => { T[a].sp = b; T[b].sp = a; };
  const g = nw('m'), h = nw('f'); wed(g, h); const kids = Array.from({ length: int(2, 3) }, () => nw(pick(['m', 'f']), [g, h]));
  kids.forEach((c, k) => { if (k < 2 && rnd() < .85) { const s = nw(T[c].s === 'm' ? 'f' : 'm'); wed(c, s); const m = int(k ? 0 : 1, 2); for (let z = 0; z < m && i < 9; z++) nw(pick(['m', 'f']), [c, s]); } });
  return T;
}
function truthFacts(T) { const F = [], P = Object.values(T), g = (o, s) => o[s === 'm' ? 0 : 1]; for (const a of P) for (const b of P) if (a !== b) { if (b.pa.includes(a.id)) F.push([a.id, g(['father', 'mother'], a.s), b.id]); if (a.pa.includes(b.id)) F.push([a.id, g(['son', 'daughter'], a.s), b.id]); if (a.sp === b.id) F.push([a.id, g(['husband', 'wife'], a.s), b.id]); if (a.pa.length && a.pa[0] === b.pa[0]) F.push([a.id, g(['brother', 'sister'], a.s), b.id]); } return F; }
const LABEL = (k, s) => s ? NAMES2[k][s === 'm' ? 0 : 1] : null;
const RELALL = ['father', 'mother', 'son', 'daughter', 'brother', 'sister', 'grandfather', 'grandmother', 'grandson', 'granddaughter', 'uncle', 'aunt', 'nephew', 'niece', 'father-in-law', 'mother-in-law', 'son-in-law', 'daughter-in-law', 'brother-in-law', 'sister-in-law', 'husband', 'wife'];
const CBD = 'Cannot be determined';
function genBlood(l) {
  const far = { 1: ['gp', 'gc', 'un', 'ne', 'sib', 'child', 'parent'], 2: ['gp', 'gc', 'un', 'ne', 'pil', 'cil', 'sil'], 3: ['un', 'ne', 'pil', 'cil', 'sil', 'gp', 'gc'] }[l];
  return until(() => {
    const T = family(), all = truthFacts(T), coded = l === 3 && rnd() < .6, need = l === 1 ? 3 : l === 2 ? 4 : 5; let facts = [];
    if (coded) { let cur = pick(Object.keys(T)); const seen = new Set([cur]); while (facts.length < 4) { const nx = all.filter(f => f[0] === cur && !seen.has(f[2])); if (!nx.length) return; const f = pick(nx); facts.push(f); cur = f[2]; seen.add(cur); } }
    else { const inn = new Set([pick(Object.keys(T))]); while (facts.length < need) { const nx = all.filter(f => inn.has(f[0]) !== inn.has(f[2])); if (!nx.length) return; const f = pick(nx); facts.push(f); inn.add(f[0]); inn.add(f[2]); } }
    const K = kin(facts), [x, y] = coded ? pick([[facts[0][0], facts[3][2]], [facts[3][2], facts[0][0]]]) : some(K.P, 2), r = K.rel(x, y);
    if (!r || !far.includes(r)) return; if (facts.some(f => (f[0] === x && f[2] === y) || (f[0] === y && f[2] === x))) return;
    const lab = LABEL(r, K.sex[x]); if (!lab && (l === 1 || rnd() < .4)) return;
    const pair = NAMES2[r]; const others = some(RELALL.filter(z => !pair.includes(z)), 3);
    const right = lab ? cap(lab) : CBD, wrong = lab ? [cap(pair.find(z => z !== lab)), ...others.slice(0, 2).map(cap), CBD] : [cap(pair[0]), cap(pair[1]), ...others.slice(0, 2).map(cap)];
    let s;
    if (coded) { const rs = [...new Set(facts.map(f => f[1]))], extra = some(Object.keys(REL).filter(z => !rs.includes(z)), Math.max(0, 5 - rs.length)), sy = some(['@', '#', '$', '%', '★', '+', '÷', '='], 8), m = {}; shuf([...rs, ...extra]).forEach((z, i) => m[z] = sy[i]); s = li(Object.keys(m).map(z => `A ${m[z]} B: A is the ${z} of B`)) + `<p class="st">${facts[0][0]} ${facts.map(f => m[f[1]] + ' ' + f[2]).join(' ')}</p>`; }
    else s = `<p>${shuf(facts).map(f => `${f[0]} is the ${f[1]} of ${f[2]}.`).join(' ')}</p>`;
    const q = mixed('blood', l, `How is <b>${x}</b> related to <b>${y}</b>?`, right, wrong, '', s); if (!q) return;
    const mk = z => z + (K.sex[z] === 'm' ? ' (♂)' : K.sex[z] === 'f' ? ' (♀)' : ' (?)');
    q.e = lab ? `<p>${mk(x)} is the <b>${lab}</b> of ${y}. Tree: ${treeText(K)}</p>` : `<p>${x} is ${pair[0]} or ${pair[1]}: nothing in the statements fixes ${x}’s gender. Tree: ${treeText(K)}</p>`;
    q.tree = { par: [...K.par], sp: [...K.sp], sib: [...K.sib], sex: K.sex, P: K.P }; q.raw = { facts, x, y, T, r, lab }; return q;
  });
}
function treeText(K) { const g = z => z + (K.sex[z] === 'm' ? '♂' : K.sex[z] === 'f' ? '♀' : '?'); const done = new Set(), out = []; for (const a of K.P) { const kids = K.P.filter(c => K.par.has(a + c)); if (!kids.length || done.has(a)) continue; const s = K.P.find(b => K.sp.has(a + b)); done.add(a); if (s) done.add(s); out.push(`${g(a)}${s ? ' = ' + g(s) : ''} → ${kids.map(g).join(', ')}`); } for (const a of K.P) { const s = K.P.find(b => K.sp.has(a + b)); if (s && !done.has(a)) { done.add(a); done.add(s); out.push(`${g(a)} = ${g(s)}`); } } for (const a of K.P) for (const b of K.P) if (a < b && K.sib.has(a + b) && !K.P.some(c => K.par.has(c + a))) out.push(`${g(a)} ~ ${g(b)} (siblings)`); return out.join('; ') + '.'; }

/* ================= ORDER & RANKING ================= */
const PN = ['Amit', 'Bina', 'Chetan', 'Divya', 'Esha', 'Farhan', 'Gauri', 'Harsh', 'Isha', 'Jatin', 'Kavya', 'Lalit', 'Manoj', 'Neha', 'Omkar', 'Priya'];
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
const P6 = perms([0, 1, 2, 3, 4, 5]), P5 = perms([0, 1, 2, 3, 4]);
function genRank(l) {
  const z = l === 1 ? pick(['tot', 'tot', 'from']) : l === 2 ? pick(['swap', 'btw', 'ht']) : pick(['minmax', 'ht', 'ht', 'swap']);
  return until(() => {
    const [a, b] = some(PN, 2); let q;
    if (z === 'tot') { const L = int(8, 24), Rr = int(7, 25), T = L + Rr - 1; q = numMix('rank', l, `In a row, ${a} is <b>${ord(L)} from the left</b> end and <b>${ord(Rr)} from the right</b> end. How many people are in the row?`, T, `<p>Total = left + right − 1 = ${L} + ${Rr} − 1 = <b>${T}</b>. (${a} was counted twice.)</p>`); q && (q.raw = { z, L, Rr, ans: T }); }
    if (z === 'from') { const T = int(28, 55), L = int(9, 20), v = T - L + 1; q = numMix('rank', l, `${a} ranks <b>${ord(L)} from the top</b> in a class of <b>${T}</b>. What is the rank from the bottom?`, v, `<p>${T} − ${L} + 1 = <b>${v}</b>.</p>`); q && (q.raw = { z, T, L, ans: v }); }
    if (z === 'swap') { const L = int(8, 15), Rr = int(9, 18), nL = L + int(4, 9); const T = nL + Rr - 1, bt = nL - L - 1, nR = Rr + (nL - L); const ask = pick(['T', 'btw', 'newR']); const s = `<p>In a row facing north, ${a} is ${ord(L)} from the left end and ${b} is ${ord(Rr)} from the right end. When they interchange places, ${a} becomes ${ord(nL)} from the left end.</p>`; const v = { T, btw: bt, newR: nR }[ask]; q = numMix('rank', l, { T: 'How many people are in the row?', btw: `How many people sit between ${a} and ${b}?`, newR: `What is ${b}’s new position from the right end?` }[ask], v, `<p>${b}’s seat is ${ord(Rr)} from right and now ${ord(nL)} from left: total = ${nL} + ${Rr} − 1 = <b>${T}</b>. Between them: ${nL} − ${L} − 1 = <b>${bt}</b>. ${b} moves to ${a}’s old seat: ${T} − ${L} + 1 = <b>${nR}</b> from the right.</p>`, s); q && (q.raw = { z, L, Rr, nL, ask, ans: v }); }
    if (z === 'btw') { const T = int(35, 60), L = int(8, 16), Rr = int(8, 16), v = T - L - Rr; if (v < 3) return; q = numMix('rank', l, `In a row of <b>${T}</b>, ${a} is ${ord(L)} from the left end and ${b} is ${ord(Rr)} from the right end. How many people are between them?`, v, `<p>${L} + ${Rr} is less than ${T}, so they do not cross: ${T} − ${L} − ${Rr} = <b>${v}</b>.</p>`); q && (q.raw = { z, T, L, Rr, ans: v }); }
    if (z === 'minmax') { const k = int(2, 5), L = int(k + 6, 18), Rr = int(k + 6, 18), mn = L + Rr - k - 2, mx = L + Rr + k; if (mn < Math.max(L, Rr)) return; const w = pick(['minimum', 'maximum']), v = w === 'minimum' ? mn : mx; q = mixed('rank', l, `${a} is ${ord(L)} from the left end and ${b} is ${ord(Rr)} from the right end of a row. Exactly ${k} people sit between them. What is the <b>${w}</b> possible number of people in the row?`, v, [w === 'minimum' ? mx : mn, v + 1, v - 1, L + Rr, v + 2], `<p>Not crossed: ${L} + ${Rr} + ${k} = <b>${mx}</b> (max). Crossed over: ${L} + ${Rr} − ${k} − 2 = <b>${mn}</b> (min).</p>`); q && (q.raw = { z, L, Rr, k, w, ans: v }); }
    if (z === 'ht') return rankHeights(l);
    return q;
  });
}
function rankHeights(l) {
  const N = some(PN, 6), what = pick([['taller', 'shorter', 'tallest', 'shortest', 'height'], ['heavier', 'lighter', 'heaviest', 'lightest', 'weight'], ['older', 'younger', 'oldest', 'youngest', 'age']]);
  const sol = pick(P6); // sol[i] = rank of person i, 0 = top
  const pool = [];
  for (let i = 0; i < 6; i++) { for (let j = 0; j < 6; j++) if (i !== j && sol[i] < sol[j]) { pool.push([`${N[i]} is ${what[0]} than ${N[j]}`, p => p[i] < p[j], 1]); for (let k = 0; k < 6; k++) if (k !== i && k !== j && sol[j] < sol[k]) pool.push([`${N[j]} is ${what[0]} than ${N[k]} but ${what[1]} than ${N[i]}`, p => p[i] < p[j] && p[j] < p[k], .5]); } const c = sol[i]; if (c > 0 && c < 5) pool.push([`Only ${['', 'one person is', 'two people are', 'three people are', 'four people are'][c]} ${what[0]} than ${N[i]}`, p => p[i] === c, 2]); if (c > 0 && c < 5) pool.push([`${N[i]} is neither the ${what[2]} nor the ${what[3]}`, p => p[i] > 0 && p[i] < 5, .6]); }
  let left = P6, cl = []; for (const c of shuf(pool)) { const n = left.filter(c[1]); if (n.length < left.length) { left = n; cl.push(c); } if (left.length === 1) break; }
  if (left.length !== 1) return; for (const c of cl.slice()) { const r = cl.filter(x => x !== c); if (P6.filter(p => r.every(x => x[1](p))).length === 1) cl = r; }
  if (cl.length < (l === 3 ? 4 : 3) || cl.length > 6) return;
  const at = r => N[sol.indexOf(r)], order = [0, 1, 2, 3, 4, 5].map(at), r = int(0, 5); const s = `<p>${N.slice(0, 5).join(', ')} and ${N[5]} all differ in ${what[4]}. ${cl.map(c => c[0]).join('. ')}.</p>`;
  const nm = [`${what[2]}`, `second ${what[2]}`, `third ${what[2]}`, `third ${what[3]}`, `second ${what[3]}`, what[3]][r];
  const q = mixed('rank', l, `Who is the <b>${nm}</b>?`, at(r), shuf(N.filter(x => x !== at(r))), `<p>${order.join(' &gt; ')}</p>`, s); if (q) q.raw = { z: 'ht', N, sol, r, text: s }; return q;
}

/* ================= DATA SUFFICIENCY ================= */
const DSO = ['Statement I alone is sufficient, but II alone is not', 'Statement II alone is sufficient, but I alone is not', 'Either statement alone is sufficient', 'Both together are not sufficient', 'Both together are needed'];
function dsFinish(l, q, A, B, sets, extra, raw) {   // sets: answers possible under I, II, both
  const [i, j, k] = sets.map(s => new Set(s)); if (!k.size) return;
  const a = i.size === 1 && j.size === 1 ? 2 : i.size === 1 ? 0 : j.size === 1 ? 1 : k.size === 1 ? 4 : 3;
  const f = s => s.size === 1 ? `fixes the answer: <b>${[...s][0]}</b>` : `leaves ${s.size > 4 ? 'many' : [...s].slice(0, 4).join(' / ')} open`;
  return Object.assign(fixed('ds', l, `${q}<br><br><b>I.</b> ${A}<br><b>II.</b> ${B}`, DSO, a, li([`I alone ${f(i)}`, `II alone ${f(j)}`].concat(a > 2 ? [`Together ${f(k)}`] : [])) + (extra || ''), '<p>Decide whether the statements are enough to answer the question.</p>'), { raw });
}
function genDS(l) {
  const want = int(0, 4);
  return until(() => {
    const z = l === 1 ? pick(['ord', 'date']) : pick(['ord', 'row', 'date', 'tot']); let q;
    if (z === 'ord' || z === 'row') {
      const N = some(PN, 5), sol = pick(P5), row = z === 'row', W = row ? ['to the left of', 'to the right of'] : ['taller than', 'shorter than'], pool = [];
      for (let i = 0; i < 5; i++) { for (let j = 0; j < 5; j++) if (i !== j) { if (sol[i] < sol[j]) pool.push([`${N[i]} ${row ? 'sits somewhere to the left of' : 'is taller than'} ${N[j]}`, p => p[i] < p[j]]); if (row && i < j) { const d = Math.abs(sol[i] - sol[j]); if (d === 1) pool.push([`${N[i]} and ${N[j]} are immediate neighbours`, p => Math.abs(p[i] - p[j]) === 1]); if (d > 1) pool.push([`exactly ${['', '', 'one person sits', 'two people sit', 'three people sit'][d]} between ${N[i]} and ${N[j]}`, p => Math.abs(p[i] - p[j]) === d]); } for (let k = 0; k < 5; k++) if (k !== i && k !== j && sol[i] < sol[j] && sol[i] < sol[k] && j < k && !row) pool.push([`${N[i]} is taller than both ${N[j]} and ${N[k]}`, p => p[i] < p[j] && p[i] < p[k]]); } if (row && (sol[i] === 0 || sol[i] === 4)) pool.push([`${N[i]} sits at an extreme end`, p => p[i] === 0 || p[i] === 4]); if (!row && sol[i] > 0 && sol[i] < 4) pool.push([`exactly ${['', 'one person is', 'two people are', 'three people are'][sol[i]]} taller than ${N[i]}`, p => p[i] === sol[i]]); }
      const mk = () => { const c = some(pool, l === 1 ? int(1, 2) : 2); return { t: cap(c.map(x => x[0]).join(', and ')) + '.', f: p => c.every(x => x[1](p)) }; };
      const A = mk(), B = mk(); if (A.t === B.t) return; let ask, val; const r = pick(row ? [2, 0, 4] : [0, 4, 2]); const [u, v] = some([0, 1, 2, 3, 4], 2);
      if (rnd() < .6) { ask = row ? `Five people, ${N.join(', ')}, sit in a row facing north. Who sits ${['at the left end', '', 'exactly in the middle', '', 'at the right end'][r]}?` : `Among ${N.join(', ')}, all of different heights, who is ${['the tallest', '', 'third tallest', '', 'the shortest'][r]}?`; val = p => N[p.indexOf(r)]; }
      else if (row) { ask = `Five people, ${N.join(', ')}, sit in a row facing north. How many people sit between ${N[u]} and ${N[v]}?`; val = p => Math.abs(p[u] - p[v]) - 1; }
      else { ask = `Among ${N.join(', ')}, all of different heights, is ${N[u]} taller than ${N[v]}?`; val = p => p[u] < p[v] ? 'yes' : 'no'; }
      const S = f => P5.filter(f).map(val); q = dsFinish(l, ask, A.t, B.t, [S(A.f), S(B.f), S(p => A.f(p) && B.f(p))], '', { z, N, A: A.t, B: B.t, ask });
    }
    if (z === 'date') {
      const d = int(5, 26), nm = pick(PN), pool = [[`after the ${ord(d - int(1, 4))}`, 0], [`before the ${ord(d + int(1, 4))}`, 0], [d % 2 ? 'on an odd date' : 'on an even date', 0], ...(d % 3 === 0 ? [['on a date that is a multiple of 3', 0]] : []), ...(d % 5 === 0 ? [['on a date that is a multiple of 5', 0]] : [])];
      const ok = (t, x) => { let m; if (m = /^after the (\d+)/.exec(t)) return x > +m[1]; if (m = /^before the (\d+)/.exec(t)) return x < +m[1]; if (/odd/.test(t)) return x % 2 === 1; if (/even/.test(t)) return x % 2 === 0; if (m = /multiple of (\d)/.exec(t)) return x % +m[1] === 0; };
      const X = [...Array(31).keys()].map(x => x + 1), a = some(pool, 2).map(p => p[0]), b = some(pool, 2).map(p => p[0]); if (a.slice().sort().join() === b.slice().sort().join() || new Set([...a, ...b]).size < 3) return;
      const S = c => X.filter(x => c.every(t => ok(t, x))).map(ord); const [ma, mb] = some(['mother', 'father', 'brother', 'sister'], 2), who = pick(['her', 'his']);
      q = dsFinish(l, `On which date of March was ${nm} born?`, `${nm}’s ${ma} correctly remembers it was ${a.join(' and ')}.`, `${nm}’s ${mb} correctly remembers it was ${b.join(' and ')}.`, [S(a), S(b), S([...a, ...b])], '', { z, a, b });
    }
    if (z === 'tot') {
      const [a, b] = some(PN, 2), L = int(9, 16), Rr = int(9, 16), k = int(2, 5), T0 = L + Rr + k;
      const F = { L: [`${a} is ${ord(L)} from the left end`, (T, x, y) => x === L], R: [`${b} is ${ord(Rr)} from the right end`, (T, x, y) => T - y + 1 === Rr], K: [`exactly ${k} people sit between ${a} and ${b}`, (T, x, y) => Math.abs(x - y) - 1 === k], KL: [`${b} sits to the right of ${a} with exactly ${k} people between them`, (T, x, y) => y - x - 1 === k], AR: [`${a} is ${ord(T0 - L + 1)} from the right end`, (T, x) => T - x + 1 === T0 - L + 1] };
      const ks = shuf(Object.keys(F)), A = ks.slice(0, 2), B = ks.slice(2, rnd() < .5 ? 3 : 4); if (!B.length) return;
      const run = M => { const S = c => { const o = new Set(); for (let T = 2; T <= M; T++) for (let x = 1; x <= T; x++) for (let y = 1; y <= T; y++) if (x !== y && c.every(z => F[z][1](T, x, y))) o.add(T); return [...o]; }; return [S(A), S(B), S([...A, ...B])]; };
      const s1 = run(45), s2 = run(70); if (s1.some((s, i) => (s.length === 1) !== (s2[i].length === 1) || !s.length)) return;
      const t = c => cap(c.map(z => F[z][0]).join(', and ')) + '.'; q = dsFinish(l, 'How many people are sitting in the row (all facing north)?', t(A), t(B), s1, '', { z, a, b, L, Rr, k, T0, A, B });
    }
    return q && q.a === want ? q : null;
  });
}

const GEN = { ineq: genIneq, syll: genSyll, code: genCode, series: genSeries, machine: genMachine, dir: genDir, blood: genBlood, rank: genRank, ds: genDS };
const strip = q => { delete q.raw; return q; };
const api = { seed, int, pick, shuf, some, ord, ROM, GEN, genMachineSet, closure, poss, SYM, worlds, kin, runM, MACH, L2N, N2L, isV, strip, cap, D8, dirOf, turn, DV, DN, kind, LABEL, TWO, judgeIneq };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.E = api;
})(this);
