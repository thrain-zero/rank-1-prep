/* Builds data/puzzles2.js. Run: node tools/make-puzzles.js
   Each puzzle starts from a random arrangement. Clues that are true of it are added until one arrangement is left,
   then every clue that is not needed is dropped. The solving order is found by always taking the clue that leaves
   the fewest cases, which is also what the page shows under "Next clue". */
'use strict';
const fs = require('fs'), path = require('path');
const B = require('../js/board.js'), E = require('../js/engine.js');
let seed = 20270118; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }, some = (a, n) => shuf(a).slice(0, n);
const range = n => [...Array(n).keys()], list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const NW = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'], cap = B.cap, ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

const NAMES = ['Aman', 'Bela', 'Charu', 'Deepak', 'Esha', 'Farid', 'Gita', 'Hari', 'Irfan', 'Jaya', 'Kunal', 'Leela', 'Mohan', 'Nisha', 'Ojas', 'Pooja', 'Qadir', 'Rekha', 'Sahil', 'Tanvi', 'Uma', 'Varun', 'Waseem', 'Yash', 'Zoya'];
const MEN = ['Aman', 'Deepak', 'Farid', 'Hari', 'Irfan', 'Kunal', 'Mohan', 'Ojas', 'Qadir', 'Sahil', 'Varun', 'Waseem', 'Yash'];
const AT = [
  { ph: 'the one from', is: 'is from', not: 'is not from', nm: 'city', each: 'is from a different city', v: ['Jaipur', 'Bhopal', 'Puri', 'Kochi', 'Delhi', 'Patna', 'Mumbai', 'Surat', 'Agra', 'Indore'] },
  { ph: 'the one who likes', is: 'likes', not: 'does not like', nm: 'fruit', each: 'likes a different fruit', v: ['kiwi', 'apple', 'banana', 'guava', 'grapes', 'orange', 'mango', 'papaya', 'litchi', 'plum'] },
  { ph: 'the one who plays', is: 'plays', not: 'does not play', nm: 'sport', each: 'plays a different sport', v: ['hockey', 'chess', 'polo', 'football', 'golf', 'carrom', 'tennis', 'cricket', 'kabaddi', 'rugby'] },
  { ph: 'the one who likes', is: 'likes', not: 'does not like', nm: 'colour', each: 'likes a different colour', v: ['green', 'red', 'white', 'yellow', 'brown', 'black', 'pink', 'blue', 'grey', 'violet'] },
  { ph: 'the one who teaches', is: 'teaches', not: 'does not teach', nm: 'subject', each: 'teaches a different subject', v: ['music', 'physics', 'English', 'maths', 'history', 'civics', 'biology', 'art', 'zoology', 'commerce'] },
  { ph: 'the one who speaks', is: 'speaks', not: 'does not speak', nm: 'language', each: 'speaks a different language', v: ['Hindi', 'Tamil', 'Urdu', 'Odia', 'Bengali', 'Punjabi', 'Kannada', 'Marathi', 'Gujarati', 'Telugu'] },
  { ph: 'the one who drinks', is: 'drinks', not: 'does not drink', nm: 'drink', each: 'has a different favourite drink', v: ['tea', 'coffee', 'milk', 'lassi', 'juice', 'soda', 'cocoa', 'water', 'sherbet', 'buttermilk'] },
];
const ITEM = { ph: 'the box of', is: 'contains', not: 'does not contain', nm: 'item', each: 'contains a different item', v: ['lamps', 'cups', 'stamps', 'pens', 'books', 'coins', 'keys', 'files'] };
const TINT = { ph: 'the box painted', is: 'is painted', not: 'is not painted', nm: 'colour', each: 'is painted a different colour', v: ['green', 'red', 'white', 'yellow', 'brown', 'black', 'pink', 'blue'] };
const att = (d, n) => { const { each, ...a } = d; return { ...a, v: some(d.v, n) }; };

/* ---------- layouts: k people, n places ---------- */
const PEOPLE = ['person', 'people'];
function layout(L, k, o = {}) {
  const box = L === 'box', names = o.names || (box ? some([...'ABCDEFGHJKLMNPQRSTVW'], k).sort().map(c => 'Box ' + c) : some(NAMES, k));
  const P = { L, n: k, names, thing: box ? ['box', 'boxes'] : PEOPLE, verb: 'sits', base: 'sit' }, all = list(names), K = NW[k];
  const left = n => range(n).map(i => ord(i + 1) + ' from left'); P.seat = left(k); let s = '';
  if (L === 'row') s = `${K} people, ${all}, sit in a straight row, all facing north.`;
  if (L === 'rowf') s = `${K} people, ${all}, sit in a straight row. Some face north and some face south.`;
  if (L === 'vac') { P.n = o.n; P.seat = left(o.n); s = `${K} people, ${all}, sit in a row of ${NW[o.n].toLowerCase()} chairs, all facing north. ${NW[o.n - k]} chairs are vacant. Every count of seats includes the vacant ones.`; }
  if (L === 'para') { const h = k / 2; s = `${K} people sit in two parallel rows of ${NW[h].toLowerCase()}, facing each other. ${names.slice(0, h).join(', ')} sit in row 1 facing south; ${names.slice(h).join(', ')} sit in row 2 facing north.`; }
  if (L === 'ring') s = `${K} people, ${all}, sit around a circular table facing the centre.`;
  if (L === 'ringm') s = `${K} people, ${all}, sit around a circular table. Some face the centre and some face outside.`;
  if (L === 'sq') s = `${K} people, ${all}, sit around a square table: four at the corners facing the centre, four at the middle of the sides facing outside.`;
  if (L === 'tri') s = `Nine people, ${all}, sit around a triangular table: one at each of the three corners, facing the centre, and two along each side, facing outside.`;
  if (L === 'floor') { P.verb = 'lives'; P.base = 'live'; P.seat = range(k).map(i => 'floor ' + (i + 1)); s = `${K} people, ${all}, live on different floors of a building with ${NW[k].toLowerCase()} floors. The lowest floor is 1 and the topmost is ${k}.`; }
  if (L === 'box') { P.seat = range(k).map(i => i + 1 + ' from bottom'); s = `${K} boxes, ${names.map(x => x.slice(4)).join(', ')}, are kept one above another.`; }
  if (L === 'flat' || L === 'flat3') { const w = B.wide(P), f = k / w; P.verb = 'lives'; P.base = 'live'; P.seat = range(k).map(i => `floor ${Math.floor(i / w) + 1}, Flat ${'ABC'[i % w]}`); s = `${K} people, ${all}, live in a building with ${NW[f].toLowerCase()} floors (1 is the lowest). ` + (w === 2 ? 'Each floor has Flat A and, to its east, Flat B.' : 'Each floor has three flats in a line from west to east: A, B, C.') + ' One person lives in each flat.'; }
  if (L === 'day') { P.verb = 'gives a talk'; P.base = 'give a talk'; P.seat = B.DAY.slice(0, k); s = `${K} people, ${all}, each give a talk on a different day of one week, Monday to ${P.seat[k - 1]}.`; }
  if (L === 'mon') { P.verb = 'has a meeting'; P.base = 'have a meeting'; P.seat = B.MON.slice(0, k); s = `${K} people, ${all}, each have a meeting in a different month, January to ${P.seat[k - 1]} of the same year.`; }
  if (L === 'md') { const m = [pick(['January', 'March']), 'April', pick(['May', 'June']), pick(['July', 'August'])], a = int(5, 13), d = [a, a + int(8, 15)]; P.verb = 'has an exam'; P.base = 'have an exam'; P.dates = d; P.seat = m.flatMap(x => d.map(y => `${x} ${y}`)); s = `${K} people, ${all}, each have an exam on a different date: the ${ord(d[0])} or the ${ord(d[1])} of ${m.slice(0, 3).join(', ')} or ${m[3]} of the same year.`; }
  if (L === 'year') { P.verb = 'was born'; P.base = 'were born'; let y = int(1955, 1966); P.val = range(k).map(() => (y += int(3, 9)) - 3); P.seat = P.val.map(String); s = `${K} people, ${all}, were born in ${P.seat.join(', ')}, one in each year. Take every age as on the same date in 2026 (2026 minus birth year).`; }
  if (L === 'group') { P.seat = some(['Audit', 'Finance', 'HR', 'IT', 'Legal', 'Research', 'Treasury'], 3); s = `${K} people, ${all}, work in three departments: ${P.seat.join(', ')}. Each department has at least two and at most ${k > 8 ? 'four' : 'three'} of them.`; }
  if (L === 'unc') { s = `An unknown number of people sit in a straight row, all facing north. ${names.join(', ')} are some of them.`; }
  P.intro = s;
  if (o.at) { P.at = att(o.at, k); P.intro += ` Each ${o.at.each}: ${P.at.v.join(', ')}.`; }
  if (o.bt) { P.bt = att(o.bt, k); P.intro += ` Each also ${o.bt.each}: ${P.bt.v.join(', ')}.`; }
  return P;
}
/* ---------- a random true arrangement ---------- */
function arrange(P) {
  const S = {}, k = P.names.length, L = P.L;
  if (L === 'group') { const lim = k > 8 ? 4 : 3; let g; do g = range(k).map(() => int(0, 2)); while ([0, 1, 2].some(z => { const c = g.filter(x => x === z).length; return c < 2 || c > lim; })); g.forEach((z, i) => S['p' + i] = z); for (const d of ['a', 'b']) if (P[d + 't']) shuf(range(k)).forEach((v, i) => S[d + i] = v); return S; }
  if (L === 'unc') { S.t = int(16, 30); some(range(S.t), k).forEach((v, i) => S['p' + i] = v); return S; }
  let seats = shuf(range(P.n)).slice(0, k); if (L === 'para') { const h = k / 2; seats = [...shuf(range(h)), ...shuf(range(h)).map(x => x + h)]; }
  if (B.RING[L]) { const per = L === 'sq' ? 2 : L === 'tri' ? 3 : 1, d = seats[0] - seats[0] % per; seats = seats.map(x => (x - d + P.n) % P.n); }
  seats.forEach((v, i) => S['p' + i] = v); for (const d of ['a', 'b']) if (P[d + 't']) shuf(seats).forEach((v, i) => S[d + i] = v);
  if (L === 'rowf' || L === 'ringm') range(k).forEach(i => S['f' + i] = rnd() < .5 ? 1 : -1);
  return S;
}
/* ---------- true clues ---------- */
function clues(P, S, size) {
  const L = P.L, k = P.names.length, ps = range(k).map(i => 'p' + i), ds = ['a', 'b'].filter(d => P[d + 't']).flatMap(d => range(k).map(i => d + i)), out = [], seen = new Set(), T = L === 'unc' ? S.t : P.n, ring = B.RING[L], W = B.wide(P);
  const ent = () => ds.length && rnd() < .62 ? pick(ds) : pick(ps), add = c => { const key = JSON.stringify(c); if (!seen.has(key) && B.ev(P, c, S) === true) { seen.add(key); out.push(c); } };
  const kinds = {
    row: 'R L N NN B B E GT C', rowf: 'R R L L N B E SF OF FD', vac: 'R L R L B B N E GT VR VL', para: 'R L N B O NF NF E', ring: 'R L R L N NN O BR', ringm: 'R R L L N BR O SF OF FD', sq: 'R L N NN O BR CO MI', tri: 'R L R L N NN BR CO MI',
    floor: 'B B GN GN C GT EV OD A', box: 'B B GN GN C GT A', flat: 'FD1 FU SM NSM DT FB FE SL', flat3: 'FD1 FU SM EW EW DT NDT FB SL FGT FA', day: 'B B GN GN C GT A', mon: 'B B GN GN C GT M31', md: 'B GN GN M31 SM NSM DT GT', year: 'B GT AD AD AM EV OD', group: 'T T NT NT G NG NG ON', unc: 'R L R L B B EL ER C',
  }[L].split(' ');
  for (let z = 0; z < size; z++) {
    let k0 = pick(kinds); if (ds.length && rnd() < (L === 'group' ? .3 : .1)) k0 = pick(['S', 'NS', 'NS']);
    let x = ent(), y = ent(); const X = S[x], Y = S[y];
    if ((k0 === 'S' || k0 === 'NS')) { if (y[0] === 'p') y = pick(ds); if (x[0] === y[0] || (x[0] === 'b' && y[0] === 'a')) continue; add([k0, x, y]); continue; }
    if (['E', 'EV', 'OD', 'CO', 'MI', 'VR', 'VL', 'DT', 'NDT', 'FE', 'FA', 'A', 'M31', 'AM', 'G', 'NG', 'FD', 'EL', 'ER'].includes(k0)) {
      if (k0 === 'DT') add([k0, x, null, X % W]); else if (k0 === 'NDT') add([k0, x, null, int(0, 2)]); else if (k0 === 'FE') add([k0, x, null, (Math.floor(X / W) + 1) % 2]); else if (k0 === 'FA') add([k0, x, null, Math.floor(X / W)]); else if (k0 === 'A') { if (rnd() < .4) add([k0, x, null, X]); }
      else if (k0 === 'M31') add([k0, x, null, B.is31(P.seat[X].split(' ')[0]) ? 1 : 0]); else if (k0 === 'AM') { const a = 2026 - P.val[X], m = [9, 8, 7, 6, 5].find(q => a % q === 0); if (m) add([k0, x, null, m]); }
      else if (k0 === 'G') { if (rnd() < .5) add([k0, x, null, x[0] === 'p' ? X : S['p' + X]]); } else if (k0 === 'NG') add([k0, x, null, int(0, 2)]); else if (k0 === 'FD') { if (x[0] === 'p') add([k0, x, null, S['f' + x.slice(1)]]); }
      else if (k0 === 'EL') { if (X < 8) add([k0, x, null, X + 1]); } else if (k0 === 'ER') { if (T - X < 9) add([k0, x, null, T - X]); } else if (k0 === 'VR' || k0 === 'VL') { if (x[0] === 'p') add([k0, x]); } else add([k0, x]);
      continue;
    }
    if (x === y || (L !== 'group' && X === Y) || (L === 'group' && x[0] !== 'p' && y[0] !== 'p' && X === Y) || (L === 'group' && x[0] === 'p' && y[0] !== 'p' && Y === +x.slice(1)) || (L === 'group' && y[0] === 'p' && x[0] !== 'p' && X === +y.slice(1))) continue;
    if (['SF', 'OF'].includes(k0) && (x[0] !== 'p' || y[0] !== 'p')) continue;
    if (k0 === 'R' || k0 === 'L') { const d = B.rdir(P, S, y); let m = (X - Y) * d * (k0 === 'R' ? 1 : -1); if (ring) m = (m % P.n + P.n) % P.n; if (m > 0 && m < (ring ? Math.ceil(P.n / 2) : 8)) add([k0, x, y, m]); }
    else if (k0 === 'BR') { const d = B.rdir(P, S, x), m = ((Y - X) * d % P.n + P.n) % P.n - 1; if (m > 0 && m < 4) add([k0, x, y, m]); }
    else if (k0 === 'B') { const m = Math.abs(X - Y) - 1; if (m > 0 && m < 8) add([k0, x, y, m]); }
    else if (k0 === 'GN') { const m = X - Y; if (m > 0 && m < 6) add([k0, x, y, m]); }
    else if (k0 === 'AD') { const m = P.val[Y] - P.val[X]; if (m > 0) add([k0, x, y, m]); }
    else if (k0 === 'FU') add([k0, x, y, 1]); else if (k0 === 'FB') { const m = Math.abs(Math.floor(X / W) - Math.floor(Y / W)) - 1; if (m > 0) add([k0, x, y, m]); }
    else add([k0, x, y]);
  }
  return out;
}
/* ---------- solver ---------- */
const domain = (P, e, st) => { const L = P.L, k = P.names.length; if (e === 't') return range(35 - 6 + 1).map(x => x + 6); if (e[0] === 'f') return [1, -1]; if (L === 'group') return e[0] === 'p' ? [0, 1, 2] : range(k); if (L === 'unc') return range(35); if (L === 'para' && e[0] === 'p') { const h = P.n / 2, i = +e.slice(1); return range(h).map(x => i < h ? x : x + h); } return range(P.n); };
const okPlace = (P, S, e, v) => { // injective places, department sizes, row length
  const L = P.L, c = e[0]; if (e === 't') return Object.keys(S).every(z => z[0] !== 'p' || S[z] < v); if (c === 'f') return true;
  if (L === 'group' && c === 'p') { let m = 0; for (let i = 0; i < P.names.length; i++) if (S['p' + i] === v) m++; return m < (P.names.length > 8 ? 4 : 3); }
  for (let i = 0; i < P.names.length; i++) if (S[c + i] === v) return false; if (L === 'unc' && S.t !== undefined && v >= S.t) return false;
  if (L === 'vac' && c !== 'p') { let all = true; for (let i = 0; i < P.names.length; i++) { const z = S['p' + i]; if (z === v) return true; if (z === undefined) all = false; } return !all; }
  if (L === 'vac' && c === 'p') { let free = 0, a = 0; for (const d of ['a', 'b']) if (P[d + 't']) { const seats = new Set(range(P.names.length).map(i => S[d + i]).filter(x => x !== undefined)); a = Math.max(a, seats.size); } return free + a <= P.names.length; }
  return true;
};
const groupOK = (P, S) => { if (P.L !== 'group') return true; const n = [0, 0, 0]; let u = 0; for (let i = 0; i < P.names.length; i++) { const v = S['p' + i]; if (v === undefined) u++; else n[v]++; } return n.reduce((a, x) => a + Math.max(0, 2 - x), 0) <= u; };
const entities = P => { const k = P.names.length, e = range(k).map(i => 'p' + i); for (const d of ['a', 'b']) if (P[d + 't']) e.push(...range(k).map(i => d + i)); if (P.L === 'rowf' || P.L === 'ringm') e.push(...range(k).map(i => 'f' + i)); if (P.L === 'unc') e.push('t'); return e; };
const needs = (P, c) => { const d = new Set(B.deps(P, c)); if (P.L === 'rowf' || P.L === 'ringm') { if (['SF', 'OF', 'FD'].includes(c[0])) { const z = new Set(); for (const e of d) z.add('f' + e.slice(1)); return z; } const e = c[0] === 'BR' ? c[1] : 'RL'.includes(c[0]) ? c[2] : null; if (e) d.add('f' + e.slice(1)); } return d; };
/* count solutions (stops at 2) */
function count(P, C, max = 2, out = null) {
  const E0 = entities(P), dep = C.map(c => [...needs(P, c)]), order = [], left = new Set(E0), S = {}; let budget = 60000;
  const deg = {}; E0.forEach(e => deg[e] = dep.filter(d => d.includes(e)).length);
  while (left.size) { let best = null, bs = -Infinity; for (const e of left) { const s = dep.reduce((a, d) => a + (d.includes(e) ? (d.every(x => x === e || !left.has(x)) ? 6 : 1) : 0), 0) * 10 + deg[e] - (e[0] === 't' ? 100 : 0); if (s > bs) { bs = s; best = e; } } order.push(best); left.delete(best); }
  const by = order.map((e, i) => { const done = new Set(order.slice(0, i + 1)); return C.filter((c, j) => dep[j].includes(e) || ['VR', 'VL', 'ON'].includes(c[0]) || (['ringm', 'rowf'].includes(P.L))); });
  const ring = B.RING[P.L], per = P.L === 'sq' ? 2 : P.L === 'tri' ? 3 : 1, anchor = order.findIndex(e => e[0] !== 'f'); let n = 0;
  const go = i => {
    if (budget-- < 0) { n = 99; return; } if (i === order.length) { if (C.every(c => B.ev(P, c, S) === true) && groupOK(P, S)) { n++; out && out.push({ ...S }); } return; }
    const e = order[i]; for (const v of ring && i === anchor ? range(per) : domain(P, e)) { if (!okPlace(P, S, e, v)) continue; S[e] = v; if (groupOK(P, S) && by[i].every(c => B.ev(P, c, S) !== false)) go(i + 1); delete S[e]; if (n >= max) return; }
  }; go(0); return n;
}
/* order a fast solver would use; null if any point leaves too many cases */
function steps(P, C, lim) {
  const E0 = entities(P), ring = B.RING[P.L], per = P.L === 'sq' ? 2 : P.L === 'tri' ? 3 : 1, used = []; let cases = [{}], left = C.map((_, i) => i), first = true; const st = [];
  const extend = (cs, es, clue, stop) => { let cur = cs; for (const e of es) { const nx = []; for (const S of cur) { if (S[e] !== undefined) { nx.push(S); continue; } const none = !Object.keys(S).some(z => 'pab'.includes(z[0])); for (const v of ring && none && e[0] !== 'f' ? range(per) : domain(P, e)) if (okPlace(P, S, e, v)) { const Z = { ...S, [e]: v }; if (groupOK(P, Z) && clue.every(c => B.ev(P, c, Z) !== false)) nx.push(Z); } if (nx.length > stop) return null; } cur = nx; } return cur.filter(S => clue.every(c => B.ev(P, c, S) !== false)); };
  const sure = cs => { const o = {}; if (cs.length) for (const e in cs[0]) if (cs.every(S => S[e] === cs[0][e])) o[e] = cs[0][e]; return o; };
  while (left.length) {
    let best = null; for (const i of left) { const nw = [...needs(P, C[i])].filter(e => !(e in cases[0])); if (nw.length > 1 && !first && cases.length > 40 && left.some(j => [...needs(P, C[j])].filter(e => !(e in cases[0])).length < 2)) continue; const r = extend(cases, nw.sort((a, b) => 'ftbap'.indexOf(b[0]) - 'ftbap'.indexOf(a[0])), [...used.map(j => C[j]), C[i]], best ? Math.min(best.r.length, lim * 12) : lim * 12); if (r && r.length && (!best || r.length < best.r.length)) best = { i, r }; }
    if (!best) return null; first = false; used.push(best.i); left = left.filter(x => x !== best.i); cases = best.r; if (cases.length > lim) return null; st.push([best.i, cases.length, sure(cases)]);
  }
  const rest = E0.filter(e => !(e in cases[0])); if (rest.length) { const r = extend(cases, rest, C, 5000); if (!r) return null; cases = r; }
  cases = cases.filter(S => C.every(c => B.ev(P, c, S) === true)); if (cases.length !== 1) return null; st.push([-1, 1, sure(cases)]); return { st, S: cases[0] };
}
/* ---------- questions ---------- */
function questions(P, S, want) {
  const L = P.L, k = P.names.length, ring = B.RING[L], at = (c, v) => { for (let i = 0; i < k; i++) if (S[c + i] === v) return i; return -1; }, N = P.names, who = v => { const i = at('p', v); return i < 0 ? null : N[i]; };
  const box = L === 'box', T = box ? 'box' : 'person', qs = [], have = new Set(), W = B.wide(P);
  const push = (kind, q, right, wrong) => { wrong = [...new Set(wrong.map(String))].filter(x => x !== String(right)); if (wrong.length < 4 || have.has(kind) || qs.some(z => z.q === q)) return; const o = shuf([String(right), ...some(wrong, 4)]); have.add(kind); qs.push({ q, o, a: o.indexOf(String(right)) }); };
  const others = x => N.filter(n => n !== x), e = () => { const d = ['p', ...(P.at ? ['a'] : []), ...(P.bt ? ['b'] : [])]; return pick(d) + int(0, k - 1); }, seatOf = x => L === 'group' ? S['p' + (x[0] === 'p' ? x.slice(1) : S[x])] : S[x], nm = x => B.ref(P, x), numOpt = (v, mx) => range(mx + 1).filter(x => x !== v).sort((a, b) => Math.abs(a - v) - Math.abs(b - v)).slice(0, 5);
  const makers = {
    detail() { const d = pick([...(P.at ? ['a'] : []), ...(P.bt ? ['b'] : [])]); if (!d) return; const D = P[d + 't'], i = int(0, k - 1), pi = L === 'group' ? S[d + i] : at('p', S[d + i]); if (rnd() < .5) push('detail', `${box ? 'Which box' : 'Who'} ${D.is} ${D.v[i]}?`, N[pi], others(N[pi])); else push('detail', `Which ${D.nm} is linked to ${N[pi]}?`, cap(D.v[i]), D.v.filter((_, j) => j !== i).map(cap)); },
    cross() { if (!P.at || !P.bt) return; const i = int(0, k - 1), j = range(k).find(z => S['b' + z] === S['a' + i]); push('cross', `Which ${P.bt.nm} is linked to ${P.at.ph} ${P.at.v[i]}?`, cap(P.bt.v[j]), P.bt.v.filter((_, z) => z !== j).map(cap)); },
    rel() { if (!['row', 'rowf', 'para', 'ring', 'ringm', 'sq', 'tri', 'vac'].includes(L)) return; const y = e(), d = B.rdir(P, S, y), m = int(1, 3), s = pick(['right', 'left']); let z = seatOf(y) + m * (s === 'right' ? d : -d); if (ring) z = (z % P.n + P.n) % P.n; if (z < 0 || z >= P.n || (L === 'para' && (z < P.n / 2) !== (seatOf(y) < P.n / 2))) return; const w = who(z), me = who(seatOf(y)); if (!w) return; push('rel' + (have.has('rel') ? 2 : ''), `Who sits ${m === 1 ? 'to the immediate' : B.TH[m] + ' to the'} ${s} of ${nm(y)}?`, w, others(w).filter(x => x !== me)); },
    opp() { if (!['ring', 'ringm', 'sq', 'para'].includes(L) || P.n % 2) return; const y = e(), w = who((seatOf(y) + P.n / 2) % P.n), me = who(seatOf(y)); push('opp', L === 'para' ? `Who faces ${nm(y)}?` : `Who sits exactly opposite ${nm(y)}?`, w, others(w).filter(x => x !== me)); },
    near() { if (!ring) return; const y = e(), z = seatOf(y), a = who((z + 1) % P.n), b = who((z + P.n - 1) % P.n), me = who(z), r = others(me); const pr = (x, w) => [x, w].sort().join(' and '); const wr = []; for (let i = 0; i < 12; i++) wr.push(pr(...some(r, 2))); push('near', `Who are the immediate neighbours of ${nm(y)}?`, pr(a, b), wr.filter(x => x !== pr(a, b))); },
    between() { if (ring || L === 'group' || L.startsWith('flat') || L === 'para' || L === 'unc') return; const x = e(), y = e(), m = Math.abs(S[x] - S[y]) - 1; if (m < 1) return; push('between', L === 'vac' ? `How many seats lie between ${nm(x)} and ${nm(y)}?` : `How many ${P.thing[1]} are there between ${nm(x)} and ${nm(y)}?`, NW[m], numOpt(m, P.n - 2).map(v => NW[v])); },
    place() { const pk = have.has('place') ? 'place2' : 'place'; if (ring || L === 'group' || L === 'unc' || L === 'para') return; const x = e(), v = S[x], w = who(v); if (['row', 'rowf', 'vac'].includes(L)) push(pk, `What is the position of ${nm(x)} from the left end?`, ord(v + 1), numOpt(v + 1, P.n).filter(z => z > 0).map(ord)); else if (box) push(pk, `Which box is ${ord(v + 1)} from the bottom?`, w, others(w)); else push(pk, `Who ${P.verb} ${['day', 'md'].includes(L) ? 'on' : L === 'floor' || L.startsWith('flat') ? 'on' : 'in'} ${P.seat[v]}?`, w, others(w)); },
    after() { if (!['floor', 'box', 'day', 'mon', 'md'].includes(L)) return; const x = e(), up = rnd() < .5, m = up ? P.n - 1 - S[x] : S[x]; push('after', L === 'floor' ? `How many people live ${up ? 'above' : 'below'} ${nm(x)}?` : box ? `How many boxes are kept ${up ? 'above' : 'below'} ${nm(x)}?` : `How many people ${P.base} ${up ? 'after' : 'before'} ${nm(x)}?`, NW[m], numOpt(m, P.n - 1).map(v => NW[v])); },
    ends() { if (L !== 'para') return; const h = P.n / 2, r = int(0, 1), R = N.slice(r * h, r * h + h), pr = (a, b) => [a, b].sort().join(' and '), right = pr(who(r * h), who(r * h + h - 1)), wr = []; R.forEach((a, i) => R.forEach((b, j) => i < j && wr.push(pr(a, b)))); push('ends', `Which two people sit at the extreme ends of row ${r + 1}?`, right, wr); },
    face() { if (L !== 'rowf' && L !== 'ringm') return; const v = pick([1, -1]), m = range(k).filter(i => S['f' + i] === v).length; push('face', `How many people face ${L === 'rowf' ? (v > 0 ? 'north' : 'south') : v > 0 ? 'the centre' : 'outside'}?`, NW[m], numOpt(m, k).map(x => NW[x])); },
    empty() { if (L !== 'vac') return; const f = range(P.n).filter(z => !who(z)); const right = f.map(z => ord(z + 1)).join(' and '); const wr = []; for (let i = 0; i < 20; i++) wr.push(some(range(P.n), f.length).sort((a, b) => a - b).map(z => ord(z + 1)).join(' and ')); push('empty', f.length > 1 ? 'Which chairs, counted from the left end, are vacant?' : 'Which chair, counted from the left end, is vacant?', right, wr); },
    floor2() { if (!L.startsWith('flat')) return; const x = e(), w = who(S[x]), f = Math.floor(S[x] / W), mates = N.filter((_, i) => Math.floor(S['p' + i] / W) === f && N[i] !== w).sort(); const wr = []; for (let i = 0; i < 16; i++) wr.push(some(others(w), W - 1).sort().join(' and ')); push('mate' + (have.has('mate') ? 2 : ''), `Who live${W === 2 ? 's' : ''} on the same floor as ${nm(x)}?`, mates.join(' and '), wr); },
    age() { if (L !== 'year') return; const [i, j] = some(range(k), 2), a = 2026 - P.val[S['p' + i]], b = 2026 - P.val[S['p' + j]]; if (rnd() < .5) push('age', `What is the sum of the ages of ${N[i]} and ${N[j]}?`, a + b, [-3, -2, -1, 1, 2, 3].map(d => a + b + d)); else push('age', `What is the difference between the ages of ${N[i]} and ${N[j]}?`, Math.abs(a - b), [-3, -2, -1, 1, 2, 3].map(d => Math.abs(a - b) + d).filter(x => x > 0)); },
    group() { if (L !== 'group') return; const g = int(0, 2), t = range(k).filter(i => S['p' + i] === g).map(i => N[i]).sort().join(', '), wr = []; for (let i = 0; i < 20; i++) wr.push(some(N, int(2, 3)).sort().join(', ')); push('group' + (have.has('group') ? 2 : ''), `Which group works in ${P.seat[g]}?`, t, wr); },
    mate() { if (L !== 'group') return; const x = e(), i = x[0] === 'p' ? +x.slice(1) : S[x], t = N.filter((_, j) => j !== i && S['p' + j] === S['p' + i]).sort(), f = a => a.length === 1 ? 'Only ' + a[0] : a.length === 2 ? a.join(' and ') : list(a), wr = []; for (let z = 0; z < 20; z++) wr.push(f(some(others(N[i]), t.length === 3 ? 3 : int(1, 2)).sort())); push('mate', `Who works with ${nm(x)}?`, f(t), wr); },
    unc() { if (L !== 'unc') return; const z = int(0, 3), i = int(0, k - 1), p = S['p' + i], near = (v, f = String) => numOpt(v, 60).filter(x => x > 0).map(f); if (z === 0) push('total', 'How many people sit in the row?', S.t, near(S.t)); if (z === 1) push('uend', `What is the position of ${N[i]} from the right end?`, ord(S.t - p), near(S.t - p, ord)); if (z === 2) { const m = int(2, 4); push('more', `If ${B.NUM[m]} more people join at the right end, how many people sit to the right of ${N[i]}?`, S.t - 1 - p + m, near(S.t - 1 - p + m)); } if (z === 3) { const [x, y] = some(range(k), 2), m = Math.abs(S['p' + x] - S['p' + y]) - 1; if (m > 1) push('ubtw', `How many people sit between ${N[x]} and ${N[y]}?`, m, near(m)); } },
    sorted() { // rearranged alphabetically: who keeps the same place
      if (!['row', 'floor', 'box', 'day', 'mon', 'ring', 'sq', 'tri'].includes(L)) return; const al = N.slice().sort(); let m, q;
      if (ring) { const a0 = N.indexOf(al[0]), s0 = S['p' + a0]; m = al.slice(1).filter((x, i) => who((s0 + i + 1) % P.n) === x).length; q = `Everyone now moves so that, going clockwise from ${al[0]}, the names are in alphabetical order. Leaving out ${al[0]}, how many people keep the same seat?`; }
      else { const top = L === 'floor' || L === 'box'; m = al.filter((x, i) => who(top ? P.n - 1 - i : i) === x).length; q = `If ${box ? 'the boxes are' : 'all the people are'} rearranged in alphabetical order from ${top ? 'top to bottom' : L === 'row' ? 'left to right' : L === 'day' ? 'Monday onwards' : 'January onwards'}, how many keep the same ${L === 'day' ? 'day' : L === 'mon' ? 'month' : box ? 'place' : L === 'floor' ? 'floor' : 'seat'}?`; }
      push('sorted', q, NW[m], numOpt(m, 6).map(x => NW[x]));
    },
    alike() { // four pairs share a gap, one does not
      if (!['row', 'floor', 'box', 'day', 'mon', 'ring', 'vac', 'md'].includes(L)) return; const lab = i => box ? N[i].slice(4) : N[i], gap = (i, j) => { let d = S['p' + j] - S['p' + i]; return ring ? (d % P.n + P.n) % P.n : d; }, all = []; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) if (i !== j) all.push([i, j]);
      const m = pick(ring ? [1, 2, 3] : [1, 2, 3, -1, -2]), good = shuf(all.filter(p => gap(...p) === m)).slice(0, 4), bad = shuf(all.filter(p => gap(...p) !== m && Math.abs(gap(...p)) !== Math.abs(m) && !(ring && gap(...p) === P.n - m))); if (good.length < 4) return;
      const tests = [...range(P.n).map(v => p => Math.abs(gap(...p)) === v), ...(ring ? range(P.n).map(v => p => Math.min(gap(...p), P.n - gap(...p)) === v) : []), p => gap(...p) > 0, p => gap(...p) % 2 === 0, p => S['p' + p[0]] % 2 === 0, p => S['p' + p[1]] % 2 === 0, p => [0, P.n - 1].includes(S['p' + p[0]]) || [0, P.n - 1].includes(S['p' + p[1]]), p => (S['p' + p[0]] + S['p' + p[1]]) % 2 === 0, p => N[p[0]] < N[p[1]]];
      const odd = bad.find(b => { const five = [...good, b]; return tests.every(t => { const h = five.map(t), y = h.filter(Boolean).length; return !((y === 4 && h[4]) || (y === 1 && !h[4])); }); }); if (!odd) return; push('alike', 'Four of these five pairs are alike in a certain way. Which one does not belong?', odd.map(lab).join(', '), good.map(p => p.map(lab).join(', ')));
    },
    kin() { if (!P.kin) return; const x = int(0, k - 1), z = S['p' + x], [q, w] = L === 'floor' ? (z < P.n - 1 ? [`living immediately above ${N[x]}`, at('p', z + 1)] : [null]) : P.n % 2 === 0 && ring ? [`sitting exactly opposite ${N[x]}`, at('p', (z + P.n / 2) % P.n)] : ring ? [`sitting to the immediate right of ${N[x]}`, at('p', (z + P.n - 1) % P.n)] : z < P.n - 1 ? [`sitting to the immediate right of ${N[x]}`, at('p', z + 1)] : [null]; if (!q) return; const K = P.kin, r = K.rel(N[w], N[x]); const l = r && E.LABEL(r, K.sex[N[w]]); if (!l) return; push('kin', `How is the person ${q} related to ${N[x]}?`, cap(l), ['Father', 'Mother', 'Son', 'Daughter', 'Brother', 'Sister', 'Grandfather', 'Grandmother', 'Grandson', 'Granddaughter', 'Uncle', 'Aunt', 'Nephew', 'Niece', 'Son-in-law', 'Daughter-in-law', 'Brother-in-law', 'Sister-in-law', 'Husband', 'Wife', 'Mother-in-law', 'Father-in-law']); },
  };
  for (const n of want) for (let z = 0; z < 60 && !(have.has(n)); z++) { const b = qs.length; makers[n](); if (qs.length > b) break; }
  const pool = shuf(Object.keys(makers)); for (let z = 0; z < 200 && qs.length < 3; z++) makers[pool[z % pool.length]]();
  if (qs.length < 3) return null; qs.length = 3;
  // two statement questions: true ones come from the clue pool, false ones are true clues with one part changed and checked again
  const T1 = clues(P, S, 1500).filter(c => !['A', 'G', 'NN'].includes(c[0])), kinds = {}; T1.forEach(c => (kinds[c[0]] = kinds[c[0]] || []).push(c)); const F1 = [];
  for (let z = 0; z < 900; z++) { const Kc = Object.keys(kinds), c = pick(kinds[pick(Kc)]).slice(), i = rnd(); if (typeof c[3] === 'number' && c[0] !== 'M31' && i < .4) c[3] += c[0] === 'FD' ? -2 * c[3] : c[0] === 'DT' || c[0] === 'FE' ? 0 : pick([-1, 1]); else if (i < .75 && typeof c[2] === 'string' && c[2][0] !== 'f') { c[2] = c[2][0] + int(0, k - 1); } else c[1] = c[1][0] + int(0, k - 1); if (c[1] === c[2] || (typeof c[3] === 'number' && c[3] < (['DT', 'FE', 'FD', 'M31', 'NDT', 'FA', 'NG'].includes(c[0]) ? -1 : 1))) continue; if (['FA', 'DT', 'NDT', 'NG'].includes(c[0]) && (c[3] < 0 || c[3] > (L === 'flat' ? 1 : 2))) continue; if (B.RING[L] && ['R', 'L'].includes(c[0]) && c[3] >= Math.ceil(P.n / 2)) continue; if (c[0] === 'S' && c[1][0] === c[2][0]) continue; if (c[0] === 'BR' && c[3] > 4) continue; if (B.ev(P, c, S) === false && !(L !== 'group' && typeof c[2] === 'string' && S[c[1]] === S[c[2]] && c[0] !== 'S')) F1.push(c); }
  const txt = c => B.text(P, c), distinct = (a, n) => { const o = [], ks = {}; for (const c of shuf(a)) { const t = txt(c); if (t && !o.includes(t) && (ks[c[0]] || 0) < 2) { o.push(t); ks[c[0]] = (ks[c[0]] || 0) + 1; } if (o.length === n) break; } return o; };
  const t = distinct(T1, 5), f = distinct(F1, 5); if (t.length < 5 || f.length < 5) return null;
  for (const [q, r, w] of shuf([['Which statement is true?', t[0], f.slice(0, 4)], ['Which statement is NOT true?', f[4], t.slice(1, 5)]])) { const o = shuf([r, ...w]); qs.push({ q, o, a: o.indexOf(r) }); }
  return qs;
}
/* ---------- family sets: people are named by a relation in some clues ---------- */
function family(k) {
  for (;;) {
    const N = [], bag = { m: shuf(MEN), f: shuf(NAMES.filter(x => !MEN.includes(x))) }, sex = {}, f = []; let i = 0; const nw = s => { if (i >= k) return i++, null; const x = bag[s].pop(); N.push(x); sex[x] = s; i++; return x; };
    const g = nw('m'), h = nw('f'); f.push([g, 'husband', h]); const nc = k > 6 ? 3 : 2, kids = range(nc).map(() => nw(pick(['m', 'f']))); kids.forEach(c => f.push([c, sex[c] === 'm' ? 'son' : 'daughter', pick([g, h])]));
    let par = kids.slice(); while (i < k - 1 && par.length) { const c = par.shift(), s = nw(sex[c] === 'm' ? 'f' : 'm'); f.push([s, sex[s] === 'm' ? 'husband' : 'wife', c]); const m = Math.min(k - i, int(1, 2)); for (let z = 0; z < m; z++) { const b = nw(pick(['m', 'f'])); f.push([b, sex[b] === 'm' ? 'son' : 'daughter', pick([c, s])]); } if (rnd() < .5) par = par.slice(0, 1); }
    if (i !== k || N.length !== k) continue; const K = E.kin(f); if (K.P.length !== k || N.some(x => !K.sex[x])) continue; const alias = {};
    N.forEach((x, a) => { const o = []; for (const y of N) if (y !== x) { const r = K.rel(x, y), l = r && E.LABEL(r, K.sex[x]); if (l && N.filter(z => z !== y && K.rel(z, y) === r && K.sex[z] === K.sex[x]).length === 1) o.push([`the ${l} of ${y}`, N.indexOf(y)]); } alias[a] = o; });
    return { names: N, facts: shuf(f).map(([a, r, b]) => `${a} is the ${r} of ${b}.`).join(' '), K, alias };
  }
}
/* ---------- build one puzzle ---------- */
function build(spec, id) {
  for (let tries = 0; tries < 400; tries++) {
    const o = { ...(spec.o || {}) }; let F = null; if (spec.fam) { F = family(spec.k); o.names = shuf(F.names); }
    if (spec.at) { o.at = spec.L === 'box' ? ITEM : pick(AT); if (spec.at > 1) o.bt = spec.L === 'box' ? TINT : pick(AT.filter(a => a.ph !== o.at.ph)); }
    const P = layout(spec.L, spec.k, o); if (F) P.kin = F.K; for (const d of ['at', 'bt']) if (P[d] && new Set(P[d].v.map(v => v.slice(0, 4))).size < P[d].v.length) { P.bad = 1; } if (P.bad) continue;
    const S = arrange(P), pool = shuf(clues(P, S, spec.pool || 700)), C = []; const direct = c => ['S', 'A', 'G', 'EL', 'ER', 'FA'].includes(c[0]); let nd = 0; const per = {};
    const okAdd = c => { if (direct(c) && nd >= (spec.direct ?? 2)) return false; if ((per[c[0]] || 0) >= (spec.L === 'group' && spec.at && /S/.test(c[0]) ? 4 + 2 * spec.at : spec.cap || 3)) return false; const key = [c[1], c[2]].sort().join(); if (typeof c[2] === 'string' && C.some(d => [d[1], d[2]].sort().join() === key)) return false; return true; };
    const add = c => { C.push(c); per[c[0]] = (per[c[0]] || 0) + 1; if (direct(c)) nd++; }; let one = false;
    for (const c of pool) if (C.length < (spec.min || 4) && okAdd(c)) add(c);
    while (C.length < 26) { // look for a second arrangement, then add a clue that rules it out
      const got = [], z = count(P, C, 2, got); if (z === 1) { one = true; break; }
      const c = pool.find(c => !C.includes(c) && okAdd(c) && (!got.length || got.some(S2 => B.ev(P, c, S2) === false))); if (!c) break; add(c);
    }
    if (!one) continue; for (const c of shuf(C.slice())) { const r = C.filter(x => x !== c); if (count(P, r) === 1) C.splice(C.indexOf(c), 1); }
    if (C.length < (spec.min || 4) || C.length > (spec.max || 13)) continue; if (spec.L === 'vac' && !C.some(c => c[0][0] === 'V') && rnd() < .5) continue;
    const r = steps(P, C, spec.lim); if (!r || (spec.lo && Math.max(...r.st.map(x => x[1])) < spec.lo)) continue; if (C.some(c => B.ev(P, c, r.S) !== true)) continue;
    const ct = C.map(c => { if (F) { P.say = {}; for (const e of [c[1], c[2]]) if (typeof e === 'string' && e[0] === 'p' && rnd() < .55) { const other = [c[1], c[2]].filter(z => z !== e).map(z => z && +z.slice(1)), al = F.alias[F.names.indexOf(P.names[+e.slice(1)])].filter(z => !other.includes(P.names.indexOf(F.names[z[1]]))); if (al.length) { P.say[e] = pick(al)[0]; break; } } } const t = B.text(P, c); delete P.say; return t; });
    if (F && ct.filter(t => /the [a-z-]+ of /i.test(t)).length < 2) continue; const qs = questions(P, r.S, spec.want || []); if (!qs) continue; if (F) { P.fam = 1; P.intro += ' They are one family. ' + F.facts; }
    delete P.kin; return { id, t: spec.t, l: spec.l, ...P, c: C, ct, S: r.S, st: r.st, qs };
  }
  throw Error('could not build ' + JSON.stringify(spec));
}
const SPECS = [ // topic, level, layout, people, how many sets
  ['row', 1, 'row', 7, 5], ['row', 1, 'row', 8, 5], ['row', 2, 'row', 8, 5, { at: 1 }], ['row', 2, 'para', 10, 3], ['row', 2, 'rowf', 7, 4], ['row', 3, 'rowf', 8, 5], ['row', 3, 'para', 8, 4, { at: 1 }], ['row', 3, 'para', 12, 3],
  ['ring', 1, 'ring', 8, 6], ['ring', 1, 'ring', 6, 4], ['ring', 2, 'ring', 8, 4, { at: 1 }], ['ring', 2, 'sq', 8, 4], ['ring', 2, 'tri', 9, 4], ['ring', 3, 'ringm', 8, 5], ['ring', 3, 'sq', 8, 3, { at: 1 }], ['ring', 3, 'tri', 9, 4, { at: 1 }],
  ['stack', 1, 'floor', 8, 5], ['stack', 1, 'box', 8, 5], ['stack', 2, 'box', 8, 4, { at: 1 }], ['stack', 2, 'floor', 8, 4, { at: 1 }], ['stack', 2, 'flat', 8, 4], ['stack', 3, 'flat', 8, 4, { at: 1 }], ['stack', 3, 'flat3', 9, 8],
  ['sched', 1, 'day', 7, 5], ['sched', 1, 'mon', 8, 5], ['sched', 2, 'day', 7, 4, { at: 1 }], ['sched', 2, 'mon', 8, 4, { at: 1 }], ['sched', 2, 'year', 8, 4], ['sched', 3, 'md', 8, 6, { at: 1 }], ['sched', 3, 'year', 8, 6, { at: 1 }],
  ['group', 1, 'group', 7, 5], ['group', 1, 'group', 8, 4], ['group', 2, 'group', 7, 5, { at: 1 }], ['group', 2, 'unc', 4, 5], ['group', 3, 'unc', 5, 6], ['group', 3, 'group', 8, 4, { at: 1 }],
  ['mix', 1, 'vac', 6, 5, { o: { n: 8 } }], ['mix', 1, 'ring', 6, 5, { fam: 1 }], ['mix', 1, 'floor', 6, 3, { fam: 1 }],
  ['mix', 2, 'ring', 8, 5, { fam: 1 }], ['mix', 2, 'row', 8, 3, { fam: 1 }], ['mix', 2, 'vac', 7, 5, { o: { n: 9 }, at: 1 }], ['mix', 2, 'day', 6, 3, { at: 2 }],
  ['mix', 3, 'floor', 7, 4, { at: 2 }], ['mix', 3, 'row', 7, 3, { at: 2 }], ['mix', 3, 'ring', 7, 3, { at: 2 }], ['mix', 3, 'box', 7, 3, { at: 2 }], ['mix', 3, 'day', 7, 3, { at: 2 }], ['mix', 3, 'group', 6, 3, { at: 2 }],
];
const LIM = { 1: 60, 2: 160, 3: 300 }, only = process.argv[2], tally = {}, jobs = [];
for (const [t, l, L, k, n, x = {}] of SPECS) {
  if (only && !`${t}-${L}`.includes(only)) continue;
  for (let i = 0; i < n; i++) { const key = `${t}-${L}${x.at ? 'a' : ''}${x.at > 1 ? 'b' : ''}${x.fam ? 'f' : ''}`, no = (tally[key + l] = (tally[key + l] || 0) + 1); jobs.push([t, l, L, k, x, `n${l}-${key}-${no}`]); }
}
function run([t, l, L, k, x, id]) {
  seed = [...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) | 0;   // each puzzle has its own seed, so a new spec never changes old puzzles
  const extra = { row: ['alike', 'sorted', 'rel', 'between'], vac: ['empty', 'between', 'rel'], ring: ['opp', 'near', 'sorted', 'alike', 'rel'], sq: ['opp', 'near', 'sorted'], tri: ['near', 'rel', 'sorted'], floor: ['alike', 'sorted', 'after', 'between'], box: ['alike', 'sorted', 'after', 'place'], day: ['alike', 'sorted', 'after'], mon: ['alike', 'sorted', 'after'], md: ['place', 'after', 'between'], flat: ['floor2', 'place'], flat3: ['floor2', 'place'], group: ['group', 'mate'], year: ['age', 'between', 'place'], unc: ['unc'], rowf: ['face', 'rel', 'between'], ringm: ['face', 'rel', 'opp', 'near'], para: ['ends', 'opp', 'rel'] }[L];
  const want = [...(x.fam ? ['kin'] : []), ...(x.at > 1 ? ['cross'] : []), ...(x.at ? ['detail'] : []), ...some(extra, 2)].slice(0, 3);
  return build({ t, l, L, k, lim: L === 'unc' ? 1500 : LIM[l],  ...x, want, direct: x.at && L === 'group' ? 4 + 2 * x.at + (l > 2) : x.at > 1 ? 4 : 2, cap: x.at && !L.startsWith('flat') && L !== 'group' && x.at < 2 ? 3 : 4, max: x.at > 1 || (x.at && /flat|group/.test(L)) ? 18 : 13, lo: x.fam ? 0 : [0, 3, 5, 8][l], pool: x.at > 1 ? 1500 : 800 }, id);
}
const show = p => console.log(p.id, p.intro, '\n  ', p.ct.join(' '), '\n  ', JSON.stringify(p.S), '\n' + p.qs.map(q => `   Q ${q.q} | ${q.o.map((x, i) => i === q.a ? '[' + x + ']' : x).join(' / ')}`).join('\n'));
const W = require('worker_threads');
if (!W.isMainThread) W.parentPort.on('message', i => { const t0 = Date.now(); let p; try { p = run(jobs[i]); } catch (e) { p = { err: /could not/.test(e) ? String(e) : e.stack }; } W.parentPort.postMessage([i, p, Date.now() - t0]); });
else {
  const out = []; let next = 0, done = 0, bad = 0; const n = Math.min(jobs.length, require('os').cpus().length);
  for (let w = 0; w < n; w++) { const k = new W.Worker(__filename, { argv: process.argv.slice(2) }), feed = () => next < jobs.length ? k.postMessage(next++) : k.terminate(); feed();
    k.on('message', ([i, p, ms]) => { if (p.err) { bad++; console.error(jobs[i][5], p.err); } else { out[i] = p; process.stderr.write(`${p.id} ${ms}ms peak ${Math.max(...p.st.map(z => z[1]))} clues ${p.c.length}\n`); } feed();
      if (++done === jobs.length) { if (only) out.filter(Boolean).forEach(show); else if (bad) { console.error(bad + ' failed, nothing written'); process.exitCode = 1; } else { fs.writeFileSync(path.join(__dirname, '../data/puzzles2.js'), '/* Made by tools/make-puzzles.js. Do not edit by hand. */\nwindow.PZ.push(\n' + out.map(p => JSON.stringify(p)).join(',\n') + '\n);\n'); console.log(out.length + ' puzzles written'); } } }); }
}
