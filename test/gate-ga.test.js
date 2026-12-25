/* The general aptitude part of the GATE section. Every question type is worked out a second way (ga-solve-num.js, ga-solve-mind.js) from its words and pictures.
   Word questions are checked for form, and for agreement with each other. ROUNDS sets how many of each kind are tried. */
const test = require('node:test'), { K, G, assert, strip, text, svgs, S, perms, near, upto } = require('./ga-lib.js'), NUM = require('./ga-solve-num.js'), MIND = require('./ga-solve-mind.js');
const { LINES, STOPS } = require(G + '/data/stops-ga.js'), NOTES = require(G + '/data/notes-ga.js'), WRITTEN = require(G + '/data/written-ga.js'), { TOY, CHECK } = require(G + '/js/toys-ga.js'), ROUNDS = +process.env.ROUNDS || 40;
const NUMS = LINES.filter(l => ['numb', 'chance', 'shape'].includes(l.id)).flatMap(l => l.stops), GA = LINES.filter(l => l.track === 'ga').flatMap(l => l.stops), WORDS = /^(bank|list|which|MATCH|agree|pairs2|odd2|order2|FIGS)$/, zOf = (t, q) => t === 'idiom' && q.raw.z === 'figs' ? 'FIGS' : t !== 'figs' && q.raw.z === 'match' ? 'MATCH' : q.raw.z;
const each = f => { for (const t of GA) K.TIER[t].forEach((a, i) => a.forEach((_, v) => { for (let r = 0; r < ROUNDS; r++) { const s = Math.floor(Math.random() * 2 ** 31); K.seed(s); const q = K.GEN[t](i + 1, v); try { f(q, t, i + 1, v); } catch (e) { e.message = `g:${t}:${i + 1}:${v}:${s}\n${e.message}`; throw e; } } })); };
const BAD = /undefined|NaN|\[object|Infinity|null|TODO|  \.|\.\.(?!\.)|,,|\ba (?:hour|honest)\b|(?<![\w–])-\d/;
const form = q => { assert.strictEqual(q.k || 'mcq', 'mcq'); assert.ok(q.o.length === 4, 'options: ' + q.o.length); assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 4); assert.strictEqual(new Set(q.o.map(o => svgs(o).length ? o.replace(/aria-label="[^"]*"/, '') : strip(o))).size, 4, 'two equal options: ' + q.o.map(strip).join(' | ')); const t = text(q) + ' ' + q.o.map(strip).join(' ') + ' ' + strip(q.e); assert.doesNotMatch(t, BAD); assert.ok(strip(q.e).length > 15, 'no explanation'); for (const h of [q.q, q.s || '', q.e, ...q.o]) for (const g of ['b', 'p', 'td', 'tr', 'table', 'div', 'span', 'svg', 'sup', 'sub', 'i', 'small', 'u']) assert.strictEqual((h.match(new RegExp(`<${g}[ >]`, 'g')) || []).length, (h.match(new RegExp(`</${g}>`, 'g')) || []).length, `<${g}> in ${h.slice(0, 200)}`); };

test('every aptitude question has the right form, and a second way of solving it gives the same answer', () => {
  let n = 0, m = 0; each((q, t) => { form(q); const z = zOf(t, q), F = NUMS.includes(t) ? NUM : MIND, f = F[t + '.' + z] || F[z]; n++; if (WORDS.test(z)) return; assert.ok(f, 'no second way for ' + z); f(q, q.raw); m++; }); assert.ok(n > ROUNDS * 300 && m > ROUNDS * 200, n + ' ' + m);
});
test('the word questions agree with each other', () => {
  const good = new Map(), poor = new Map(), means = new Map(), figs = new Map(), pair = new Map(), put = (M, k, v) => { if (M.has(k)) assert.strictEqual(M.get(k), v, k); else M.set(k, v); }, P = o => strip(o).split(' : ').sort().join(' : '); let wrong = [];
  each((q, t) => { const z = zOf(t, q), r = strip(q.o[q.a]);
    if (z === 'which') { const L = (q.s.match(/<p>.*?<\/p>/g) || []).map(x => strip(x).replace(/^[PQRS]\. /, '')), on = r.match(/\b[PQRS]\b/g); L.forEach((x, i) => (on.includes('PQRS'[i]) ? good : poor).set(t + x, 1)); assert.strictEqual(L.length, 4); }
    if (z === 'MATCH') { const [a, b] = q.s.split(/<div><small>/).slice(1).map(h => (h.match(/<p>.*?<\/p>/g) || []).map(x => strip(x).replace(/^[PQRS1-4]\. /, ''))); assert.ok(a.length === 4 && b.length === 4); r.split(', ').forEach((x, i) => { assert.strictEqual(x[0], 'PQRS'[i]); put(means, a[i], b[x[2] - 1]); }); }
    if (z === 'agree') { assert.strictEqual(r.endsWith('s') && r !== 'miss', !q.raw.pl, r + ' ' + text(q)); }
    if (z === 'FIGS') { put(figs, r, q.raw.k); q.o.forEach((o, i) => i !== q.a && wrong.push([figs, strip(o), q.raw.k])); }
    if (/^(pairs2|order2)$/.test(z)) { put(pair, P(r), q.raw.k); q.o.forEach((o, i) => i !== q.a && P(o) !== P(r) && wrong.push([pair, P(o), z === 'order2' && q.raw.O.length ? '' : q.raw.k])); }
    if (z === 'list') { const L = K.LISTS[q.raw.b], e = L[q.raw.i], x = q.raw.back; assert.ok(r === strip(e[x ? 0 : 1]), r); assert.ok(text(q).includes(strip(e[x ? 1 : 0])), text(q)); const g = [q.raw.i, ...q.raw.w].map(i => L[i][2]); assert.strictEqual(new Set(g).size, 4, 'two of one group'); } });
  for (const k of good.keys()) assert.ok(!poor.has(k), 'right and wrong: ' + k); for (const [M, o, k] of wrong) if (M.has(o)) assert.notStrictEqual(M.get(o), k, o);
});
test('lists of written items hold together', () => {
  let n = 0; for (const b in K.BANKS) { const L = K.BANKS[b], first = L.map(x => JSON.stringify(x)); assert.strictEqual(new Set(first).size, L.length, b); assert.ok(L.length >= 6, `${b}: only ${L.length}`); n += L.length; } assert.ok(n > 600, 'items: ' + n);
  for (const b in K.LISTS) { const L = K.LISTS[b]; assert.strictEqual(new Set(L.map(x => x[0])).size, L.length, b); L.forEach(x => assert.ok(x[0] && x[1], b + ': ' + x)); }
});
test('every topic has rules, a lesson, a model and written questions', () => {
  assert.strictEqual(GA.length, 32); assert.strictEqual(new Set(GA).size, 32);
  for (const t of GA) { const s = STOPS[t], N = (NOTES.NOTES || NOTES)[t], W = WRITTEN[t]; assert.ok(s && s.n && s.full && s.play && s.r.length >= 4, t); s.need.forEach(x => assert.ok(GA.includes(x) && GA.indexOf(x) < GA.indexOf(t), `${t} needs ${x} first`)); assert.ok(TOY[t], t + ' has no model'); assert.ok(N && N.idea && N.words.length > 2 && N.ask.length > 2 && N.how.length > 2 && N.trap.length > 2, t + ' lesson'); assert.doesNotMatch(strip(JSON.stringify(N)), /undefined|NaN|\[object/); assert.ok(W && W.length >= 4, t); assert.deepStrictEqual(K.TIER[t].map(a => a.length >= 2), [true, true, true], t);
    W.forEach((x, i) => { const id = `w:${t}:${i}`; assert.ok(x.l >= 1 && x.l <= 3 && x.q && x.e.length > 15, id); assert.ok(x.o.length === 4 && new Set(x.o.map(strip)).size === 4, id); assert.doesNotMatch(strip(x.q + x.o.join(' ') + x.e), /undefined|NaN|(?<![\w–])-\d/, id); }); }
});
test('the models calculate correctly', () => {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), gcd = (a, b) => upto(Math.min(a, b)).filter(d => a % d === 0 && b % d === 0).at(-1), eq = (a, b, id) => assert.ok(Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)), `${id}: ${a} and ${b}`);
  for (let i = 0; i < 300; i++) {
    const a = R(2, 120), b = R(2, 120), n = CHECK.num(a, b); assert.strictEqual(n.hcf, gcd(a, b)); assert.strictEqual(n.lcm, upto(b).map(k => a * k).find(x => x % b === 0)); assert.strictEqual(n.x.reduce((p, q) => p * q, 1), a);
    const u = R(1, 90), v = R(1, 90), g = R(1, 200), w = CHECK.road(u, v, g, i % 2); if (w.t === null) assert.ok(i % 2 && u <= v); else eq(i % 2 ? u * w.t : u * w.t + v * w.t, i % 2 ? g + v * w.t : g, 'road');
    const p = R(-6, 6), c = R(-8, 9), Q = CHECK.quad(p, c); Q.r.forEach(x => assert.ok(Math.abs(x * x + p * x + c) < 1e-9)); if (!Q.r.length) assert.ok(upto(400, 0).every(k => ((k - 200) / 20) ** 2 + p * (k - 200) / 20 + c > 0));
    const r = R(1, 9), s = R(1, 9), all = upto(r + s).flatMap(x => upto(r + s).filter(y => y !== x).map(y => (x <= r) !== (y <= r))), B = CHECK.bag(r, s); eq(B[0], r / (r + s), 'bag'); eq(B[1], all.filter(Boolean).length / all.length, 'bag 2');
    const L = upto(5).map(() => R(0, 40)), T = CHECK.stat(L); eq(T.m, S(L) / 5, 'mean'); assert.ok(L.filter(x => x < T.med).length <= 2 && L.filter(x => x > T.med).length <= 2 && L.includes(T.med)); eq(T.v, S(L.map(x => x * x)) / 5 - T.m ** 2, 'variance');
    const A = R(0, 60), D = R(0, 60), E = R(0, 60), M = R(20, 100), V = CHECK.venn(A, D, E, M); if (V) { assert.strictEqual(V.A + V.both, A); assert.strictEqual(V.B + V.both, D); assert.strictEqual(V.A + V.B + V.both + V.none, M); } else assert.ok(E > A || E > D || A + D - E > M);
    assert.strictEqual(CHECK.shift('ABCXYZ', i % 27 - 13), [...'ABCXYZ'].map(x => String.fromCharCode(65 + (x.charCodeAt(0) - 65 + i % 27 - 13 + 52) % 26)).join('')); assert.strictEqual(CHECK.figsNext(i % 8, i % 9 - 4, 3), ((i % 8 + 3 * (i % 9 - 4)) % 8 + 8) % 8);
  }
  for (const n of upto(6)) for (const r of upto(n)) { const [x, y] = CHECK.comb(n, r), W = perms(upto(n)).map(a => a.slice(0, r)); assert.strictEqual(x, new Set(W.map(String)).size); assert.strictEqual(y, new Set(W.map(a => String(a.sort()))).size); }
  const [cyl, cone, ball] = CHECK.mens(3, 6); eq(cyl, Math.PI * 54, 'cylinder'); eq(cone * 3, cyl, 'cone'); eq(ball * 3, 2 * cyl, 'a ball fills two thirds of its cylinder');
  for (const [f] of CHECK.figs.map((_, i) => [i])) for (const m of [[], [0], [1], [2], [3], [0, 0], [0, 2], [2, 0], [2, 3], [0, 1], [3, 0, 0, 2]]) { const o = CHECK.turn(f, m); assert.ok(o.one.length === (f ? 2 : 1), 'one single move does the same, two for a figure with a symmetry'); assert.strictEqual(o.g.join('').replace(/\./g, '').length, CHECK.figs[f].join('').replace(/\./g, '').length); }
  CHECK.seats.forEach(([, C], x) => { let k = 121; for (const n of upto(C.length, 0)) { const l = CHECK.seat(x, n).length; assert.ok(l >= 1 && l <= k); k = l; } assert.strictEqual(k, 1, 'the last clue leaves one order'); });
  CHECK.board.forEach((b, i) => assert.strictEqual(CHECK.tiles(i), !!b[5], b[0])); CHECK.stories.forEach(([, T, W]) => { assert.strictEqual(T.length, 5); assert.strictEqual(W.length, 4); }); CHECK.texts.forEach(([, T, Q]) => Q.forEach(q => { assert.ok(q[1] >= 0 && q[1] < 3); q[2].forEach(j => assert.ok(T[j])); }));
  CHECK.nets.forEach((N, i) => { const F = CHECK.net(i, 90), O = F.map(f => f.n.map(Math.round).join()); assert.strictEqual(new Set(O).size, 6, 'six different sides'); const c = [0, 1, 2].map(k => S(F.map(f => f.m[k])) / 6); F.forEach(f => assert.ok(S(f.m.map((x, k) => (x - c[k]) * f.n[k])) > .49, 'the letters are outside')); });
});
