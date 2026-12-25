/* Compiles the C programs of the GATE section with gcc and compares what they print with the answer on the site.
   Memory and arithmetic checks are on, so a program with undefined behaviour fails too. Skipped when gcc is missing. ROUNDS sets how many of each kind are tried. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const G = path.join(__dirname, '..', 'gate-cse', 'js'), K = require(path.join(G, 'core.js')); for (const f of fs.readdirSync(G)) if (/^gen-/.test(f)) require(path.join(G, f));
const { gcc, check } = require('./gcc.js'), ROUNDS = +process.env.ROUNDS || 4, strip = h => h.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
test('every generated C program prints the answer', { skip: gcc ? false : 'gcc is not installed' }, async () => {
  const list = [], seen = new Set(); for (const t in K.TIER) K.TIER[t].forEach((T, l) => T.forEach((_, v) => { for (let s = 1; s <= ROUNDS; s++) { K.seed(s * 7919 + v); const q = K.GEN[t](l + 1, v); if (!q.raw?.c || seen.has(q.raw.c)) continue; seen.add(q.raw.c); const id = `${t} level ${l + 1} kind ${v} seed ${s}`; list.push({ id, c: q.raw.c, out: q.raw.out }); if (q.raw.out[0] !== '*') { const a = q.k === 'nat' ? String(q.a) : strip(q.o[q.a]).replace('−', '-'); assert.strictEqual(a.trim(), q.raw.out.trim(), id); } } }));
  const bad = await check(list); assert.deepStrictEqual(bad.slice(0, 5), [], bad.length + ' wrong'); assert.ok(list.length > 200, list.length + ' programs');
});
test('every C program in the lessons and written questions prints what the site says', { skip: gcc ? false : 'gcc is not installed' }, async () => {
  const D = path.join(__dirname, '..', 'gate-cse', 'data'), W = require(path.join(D, 'written.js')), list = require(path.join(D, 'notes.js')).PROGS.map((x, i) => ({ id: 'notes ' + i, ...x })); for (const s in W) W[s].forEach((q, i) => { if (q.c && q.out !== undefined) list.push({ id: `${s} ${i}`, c: q.c, out: String(q.out) }); });
  assert.deepStrictEqual(await check(list), []);
});
