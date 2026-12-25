/* Quant, data line: charts, tables, caselets and data sufficiency, and the promises that hold for the whole section. */
const test = require('node:test'), assert = require('node:assert'), { Q, N, seedAt, sound, topics, text } = require('./quant/all.js'), { READ, check, agree } = require('./quant/sets.js');
topics(require('./quant/enough.js'));
for (const t in Q.S) test(`${t}: every data set is read from the screen and answered again`, () => {
  for (const k in Q.S[t]) { const read = READ[t + '.' + k]; assert.ok(read, `no reader for ${t}.${k}`); for (let s = 1; s <= (N || 25); s++) { const Z = Q.set(t, k, seedAt(s)), m = `${t}.${k} seed ${seedAt(s)}`; assert.strictEqual(Z.length, 5, m); assert.strictEqual(new Set(Z.map(q => q.q)).size, 5, m); assert.strictEqual(agree(Z[0].s), '', m); const W = read(Z[0].s); for (const q of Z) { sound(q, m); assert.deepStrictEqual(check(q, W), q.o.map((_, i) => i === q.a), m + ': ' + text(q.q) + ' ' + q.o.map(text).join(' ; ')); } } }
});
test('the same key always gives the same question', () => {
  for (const t in Q.T) for (const k in Q.T[t]) { const a = JSON.stringify(Q.one(t, k, 4321)); Q.one(t, k, 99); assert.strictEqual(JSON.stringify(Q.one(t, k, 4321)), a, t + k); }
  for (const t in Q.S) for (const k in Q.S[t]) { const a = JSON.stringify(Q.set(t, k, 4321)); Q.set(t, k, 99); assert.strictEqual(JSON.stringify(Q.set(t, k, 4321)), a, t + k); }
});
test('where the options never change, each of them is right often enough', () => {
  for (const [t, only, n] of [['qds', null, 500], ['quad', ['plain', 'coef', 'cube', 'move', 'part', 'bigc', 'surd', 'rootsq'], 500], ['qcomp', ['roots', 'one'], 500]]) { const c = [0, 0, 0, 0, 0], K = only || Object.keys(Q.T[t]); for (let s = 1; s <= n; s++) c[Q.one(t, K[s % K.length], seedAt(s * 31)).a]++; c.forEach(x => assert.ok(x > n * .13 && x < n * .28, `${t}: ${c}`)); }
});
test('every stop has all three levels, and enough question types', () => {
  const L = require('./load.js')('data/stops.js', 'data/notes.js', 'data/quant.js'), all = [...new Set([...Object.keys(Q.T), ...Object.keys(Q.S)])]; assert.strictEqual(all.length, 27); let types = 0; for (const t of all) { const S = L.STOPS[t], n = L.NOTES[t]; assert.ok(S && S.r.length === 5 && S.sec > 0, t); assert.ok(n && n.f.length >= 2 && n.tip, t + ' notes'); } assert.deepStrictEqual(L.LINES.filter(x => x.sec === 'quant').flatMap(x => x.stops).sort(), all.slice().sort());
  for (const t of all) for (const l of [1, 2, 3]) { const n = (Q.T[t] ? Q.names(t, l) : Q.setNames(t, l)).length; assert.ok(n >= 1, t + l); types += n; } assert.ok(types >= 380, types + ' types');
});
